"""Input duty access through permissions on the linked purchase document.

Only these narrowly scoped endpoints may save the auxiliary calculation without
its own role rule. Generic Frappe APIs and other DocTypes remain protected.
"""
import math
import re

import frappe
from frappe import _

CALC = "Input Duty Calculation"
PARENTS = {"Purchase Order", "Purchase Receipt", "Purchase Invoice"}
NUMBERS = (
    "exchange_rate", "invoice_value", "misc_charges", "loading_charges",
    "total_invoice_value", "freight", "insurance_percentage", "insurance_amount",
    "assessable_value", "custom_duty_percentage", "custom_duty_amount",
    "sws_percentage", "sws_amount", "igst_percentage", "igst_amount", "total_duty",
)


def _deny():
    frappe.throw(_("You do not have permission to access this purchase calculation."), frappe.PermissionError)


def _text(value, label):
    if not isinstance(value, str) or not value.strip() or len(value) > 140:
        frappe.throw(_("Invalid {0}.").format(label))
    return value


def _temporary(parent_type, name):
    prefix = "new-" + parent_type.lower().replace(" ", "-") + "-"
    return re.fullmatch(re.escape(prefix) + r"[A-Za-z0-9_-]+", name) is not None


def _context(parent_type, parent_name, write=False):
    if frappe.session.user == "Guest" or parent_type not in PARENTS:
        _deny()
    _text(parent_name, "purchase document name")
    if frappe.db.exists(parent_type, parent_name):
        parent = frappe.get_doc(parent_type, parent_name)
        parent.check_permission("read")
        if write:
            parent.check_permission("write")
        return parent
    # A local unsaved document has no server-side document permissions yet.
    # Only users allowed to create that purchase type may access their OWN drafts.
    if not _temporary(parent_type, parent_name) or not frappe.has_permission(parent_type, "create"):
        _deny()
    return None


def _row(parent, row_name):
    _text(row_name, "item row")
    if parent is None:
        return None
    for row in parent.get("items") or []:
        if row.name == row_name:
            return row
    _deny()


def _filters(parent_type, parent_name, row_name=None, draft=False):
    filters = {"reference_doctype": parent_type, "reference_name": parent_name}
    if row_name is not None:
        filters["reference_item_row"] = row_name
    if draft:
        filters["owner"] = frappe.session.user
    return filters


def _schema():
    meta = frappe.get_meta(CALC)
    tables = {}
    for key, child in (("additional", "Input Duty Additional Item"),
                       ("other", "Other Charges"), ("duty", "Input Duty Item")):
        fields = [f for f in meta.fields if f.fieldtype == "Table" and f.options == child]
        links = [f for f in frappe.get_meta(child).fields if f.fieldtype == "Link" and f.options == "Item"]
        if len(fields) != 1 or len(links) != 1:
            frappe.throw(_("Invalid Input Duty Calculation table configuration: {0}").format(child))
        tables[key] = {"table": fields[0].fieldname, "item": links[0].fieldname}
    if (tables["additional"]["table"] != "additional_items" or
        tables["duty"]["table"] != "duty_items" or tables["other"]["item"] != "item"):
        frappe.throw(_("Input Duty Calculation table configuration does not match the calculator."))
    return tables


def _number(value, label, maximum=None):
    try:
        result = float(value or 0)
    except (TypeError, ValueError, OverflowError):
        frappe.throw(_("Invalid value for {0}.").format(label))
    if not math.isfinite(result) or result < 0 or (maximum is not None and result > maximum):
        frappe.throw(_("Invalid value for {0}.").format(label))
    return result


def _find(filters):
    # This query is deliberately called ONLY after parent/draft authorization.
    rows = frappe.get_all(CALC, filters=filters, fields=["name"], order_by="modified desc", limit_page_length=1)
    return frappe.get_doc(CALC, rows[0].name) if rows else None


def _result(doc, schema):
    if not doc:
        return None
    fields = ("name", "item_code", "reference_doctype", "reference_name", "reference_item_row", "currency", *NUMBERS)
    result = {key: doc.get(key) for key in fields}
    for entry in schema.values():
        field, item = entry["table"], entry["item"]
        result[field] = [{key: row.get(key) for key in (item, "percentage", "amount")} for row in doc.get(field) or []]
    return result


@frappe.whitelist(methods=["POST"])
def get_calculation(parent_type, parent_name, row_name):
    parent = _context(parent_type, parent_name)
    _row(parent, row_name)
    schema = _schema()
    doc = _find(_filters(parent_type, parent_name, row_name, draft=parent is None))
    return {"schema": schema, "calculation": _result(doc, schema)}


@frappe.whitelist(methods=["POST"])
def save_calculation(values):
    values = frappe.parse_json(values)
    if not isinstance(values, dict):
        frappe.throw(_("Invalid calculation data."))
    parent_type = values.get("reference_doctype")
    parent_name = values.get("reference_name")
    row_name = values.get("reference_item_row")
    parent = _context(parent_type, parent_name, write=True)
    item_row = _row(parent, row_name)
    schema = _schema()
    doc = _find(_filters(parent_type, parent_name, row_name, draft=parent is None))
    if doc is None:
        doc = frappe.new_doc(CALC)
    # Never accept a client-supplied record name, owner, permissions or arbitrary fields.
    doc.reference_doctype = parent_type
    doc.reference_name = parent_name
    doc.reference_item_row = row_name
    doc.item_code = _text(item_row.item_code if item_row else values.get("item_code"), "item code")
    doc.currency = _text(values.get("currency"), "currency")
    for key in NUMBERS:
        doc.set(key, _number(values.get(key), key, 100 if key == "igst_percentage" else None))
    for entry in schema.values():
        field, item = entry["table"], entry["item"]
        rows = values.get(field, [])
        if not isinstance(rows, list) or len(rows) > 1000:
            frappe.throw(_("Invalid charge table."))
        doc.set(field, [])
        for row in rows:
            if not isinstance(row, dict):
                frappe.throw(_("Invalid charge row."))
            doc.append(field, {item: _text(row.get(item), "charge item"),
                               "percentage": _number(row.get("percentage"), "percentage", 100),
                               "amount": _number(row.get("amount"), "amount")})
    # Parent permission and row ownership have already been checked above.
    # Skip only the auxiliary DocType's redundant role check, never the parent check.
    if doc.is_new():
        doc.insert(ignore_permissions=True)
    else:
        doc.save(ignore_permissions=True)
    return _result(doc, schema)


@frappe.whitelist(methods=["POST"])
def sync_references(parent_type, old_docname, new_docname, rows):
    if parent_type not in PARENTS or frappe.session.user == "Guest":
        _deny()
    _text(old_docname, "temporary document name")
    if not _temporary(parent_type, old_docname) or frappe.db.exists(parent_type, old_docname):
        _deny()
    parent = _context(parent_type, new_docname, write=True)
    if parent is None or parent.owner != frappe.session.user:
        _deny()
    rows = frappe.parse_json(rows)
    if not isinstance(rows, list):
        frappe.throw(_("Invalid item reference mapping."))
    # Only calculations owned by this session user may be moved from a local draft.
    calculations = frappe.get_all(CALC, filters=_filters(parent_type, old_docname, draft=True),
                                  fields=["name", "reference_item_row", "item_code"], limit_page_length=0)
    mapping = {r.get("old_name"): r for r in rows if isinstance(r, dict)}
    planned = []
    destinations = set()
    for calc in calculations:
        old_row = mapping.get(calc.reference_item_row)
        matches = [r for r in parent.get("items") or [] if old_row and r.idx == old_row.get("idx") and r.item_code == old_row.get("item_code") and r.item_code == calc.item_code]
        if len(matches) != 1:
            frappe.throw(_("Could not match a saved duty calculation to its purchase item. Review the item rows."))
        target = matches[0].name
        if target in destinations or _find(_filters(parent_type, new_docname, target)):
            frappe.throw(_("A calculation already exists for the destination item. Review duplicate references."))
        destinations.add(target)
        planned.append((calc.name, target))
    for name, target in planned:
        doc = frappe.get_doc(CALC, name)
        doc.reference_name = new_docname
        doc.reference_item_row = target
        doc.save(ignore_permissions=True)
    return {"updated": len(planned)}
