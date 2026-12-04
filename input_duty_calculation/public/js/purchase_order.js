
// frappe.ui.form.on("Purchase Order Item", {
//     custom_input_duty_calculation(frm, cdt, cdn) {
//         open_input_duty_calculation(frm, locals[cdt][cdn]);
//     }
// });


// async function open_input_duty_calculation(frm, row) {

//     const round2 = value =>
//         Math.round((flt(value) + Number.EPSILON) * 100) / 100;

//     const esc = frappe.utils.escape_html;
//     const currency = frm.doc.currency || "INR";
//     const exchange_rate = flt(frm.doc.conversion_rate) || 1;


//     // ==================================================
//     // 1. CREATE DIALOG
//     // ==================================================

//     const dialog = new frappe.ui.Dialog({

//         title: __("Input Duty Calculation"),

//         fields: [
//             {
//                 fieldtype: "HTML",
//                 fieldname: "duty_html"
//             }
//         ],

//         primary_action_label: __("Save Calculation"),

//         primary_action: async function() {

//             calculate();

//             const get = field => flt(
//                 wrapper.find(`[data-field="${field}"]`).val()
//             );

//             const invoice_value = get("invoice_value");

//             const invoice_additional_total =
//                 get_invoice_additional_total();

//             const total_invoice_value =
//                 invoice_value + invoice_additional_total;

//             const base_invoice_inr =
//                 total_invoice_value * exchange_rate;

//             const duty_total = get_duty_total();

//             const revised_assessable_value =
//                 base_invoice_inr + duty_total;


//             // Existing Input Duty Calculation fields

//             const values = {

//                 doctype: "Input Duty Calculation",

//                 item_code: row.item_code,

//                 currency: currency,
//                 exchange_rate: exchange_rate,

//                 invoice_value: invoice_value,

//                 misc_charges: invoice_additional_total,
//                 loading_charges: 0,

//                 total_invoice_value: total_invoice_value,

//                 freight: get_duty_amount_by_name("FREIGHT"),

//                 insurance_percentage:
//                     get_duty_percentage_by_name("INSURANCE"),

//                 insurance_amount:
//                     get_duty_amount_by_name("INSURANCE"),

//                 assessable_value: revised_assessable_value,

//                 custom_duty_percentage:
//                     get_duty_percentage_by_name("CUSTOM DUTY"),

//                 custom_duty_amount:
//                     get_duty_amount_by_name("CUSTOM DUTY"),

//                 sws_percentage:
//                     get_duty_percentage_by_name("SWS"),

//                 sws_amount:
//                     get_duty_amount_by_name("SWS"),

//                 igst_percentage: 0,
//                 igst_amount: 0,

//                 total_duty: duty_total
//             };


//             try {

//                 dialog.get_primary_btn().prop("disabled", true);

//                 await frappe.call({

//                     method: "frappe.client.insert",

//                     args: {
//                         doc: values
//                     },

//                     freeze: true,
//                     freeze_message: __("Saving Input Duty Calculation...")

//                 });

//                 dialog.hide();

//                 frappe.show_alert({
//                     message: __("Input Duty Calculation Saved Successfully"),
//                     indicator: "green"
//                 });

//             } catch (error) {

//                 console.error(error);

//                 frappe.msgprint({
//                     title: __("Save Failed"),
//                     message: __(
//                         "Unable to save Input Duty Calculation. Please check DocType permissions and mandatory fields."
//                     ),
//                     indicator: "red"
//                 });

//             } finally {

//                 dialog.get_primary_btn().prop("disabled", false);

//             }
//         }
//     });


//     dialog.show();

//     const wrapper = dialog.fields_dict.duty_html.$wrapper;


//     // ==================================================
//     // 2. INPUT HELPERS
//     // ==================================================

//     const number_input = (field, value = "") => `
//         <input type="number"
//             step="any"
//             class="form-control idc-input"
//             data-field="${field}"
//             value="${value}"
//             placeholder="">
//     `;

//     const calculated_input = field => `
//         <input type="text"
//             class="form-control idc-calculated"
//             data-field="${field}"
//             value=""
//             readonly>
//     `;


//     // ==================================================
//     // 3. COMPACT PROFESSIONAL UI
//     // ==================================================

//     wrapper.html(`

//         <style>

//             .idc-sheet {
//                 font-family: Arial, sans-serif;
//                 font-size: 13px;
//                 color: var(--text-color);
//                 line-height: 1.4;
//             }

//             .idc-section-title {
//                 font-size: 15px;
//                 font-weight: 700;
//                 margin: 13px 0 8px;
//                 padding-bottom: 6px;
//                 border-bottom: 1px solid var(--border-color);
//             }

//             .idc-table {
//                 width: 100%;
//                 border-collapse: separate;
//                 border-spacing: 0;
//                 table-layout: fixed;
//                 font-size: 12px;
//             }

//             .idc-table th,
//             .idc-table td {
//                 border-right: 1px solid var(--border-color);
//                 border-bottom: 1px solid var(--border-color);
//                 padding: 5px 7px;
//                 height: 34px;
//             }

//             .idc-table th:first-child,
//             .idc-table td:first-child {
//                 border-left: 1px solid var(--border-color);
//             }

//             .idc-table thead th {
//                 border-top: 1px solid var(--border-color);
//                 background: var(--subtle-fg);
//                 font-size: 12px;
//                 font-weight: 700;
//                 text-align: center;
//             }

//             .idc-table .form-control {
//                 height: 29px;
//                 min-height: 29px;
//                 font-size: 12px;
//                 padding: 3px 7px;
//                 border-radius: 4px;
//                 box-shadow: none;
//             }

//             .idc-total td {
//                 background: var(--subtle-fg);
//                 font-weight: 700;
//             }

//             .idc-dynamic-row {
//                 display: grid;
//                 grid-template-columns:
//                     minmax(120px, 1.7fr)
//                     minmax(65px, 0.7fr)
//                     minmax(90px, 1fr)
//                     29px;
//                 gap: 5px;
//                 align-items: center;
//                 margin-bottom: 5px;
//             }

//             .idc-dynamic-row .form-control {
//                 height: 29px;
//                 min-height: 29px;
//                 font-size: 12px;
//                 padding: 3px 6px;
//                 border-radius: 4px;
//             }

//             .idc-dynamic-row .idc-percentage,
//             .idc-dynamic-row .idc-amount {
//                 text-align: right;
//             }

//             .idc-dynamic-row .idc-remove {
//                 width: 29px;
//                 height: 29px;
//                 padding: 2px;
//             }

//             .idc-add-item {
//                 height: 28px;
//                 padding: 3px 9px;
//                 font-size: 12px;
//                 margin-top: 3px;
//             }

//             .idc-summary {
//                 margin-top: 9px;
//             }

//             .idc-summary td:last-child {
//                 text-align: right;
//                 font-weight: 600;
//             }

//             @media(max-width: 550px) {
//                 .idc-dynamic-row {
//                     grid-template-columns:
//                         minmax(85px, 1.5fr)
//                         minmax(55px, 0.7fr)
//                         minmax(70px, 1fr)
//                         27px;
//                     gap: 3px;
//                 }
//             }

//         </style>


//         <div class="idc-sheet">

//             <!-- FIRST SECTION: INVOICE DETAILS -->

//             <table class="idc-table">

//                 <thead>
//                     <tr>
//                         <th style="width:40%">Particulars</th>
//                         <th>Amount (${esc(currency)})</th>
//                     </tr>
//                 </thead>

//                 <tbody>

//                     <tr>
//                         <td>Invoice Value</td>
//                         <td>
//                             ${number_input("invoice_value", row.amount || "")}
//                         </td>
//                     </tr>

//                     <tr>
//                         <td colspan="2">

//                             <b>Additional Items</b>

//                             <div id="idc-invoice-items"
//                                 style="margin-top:7px">
//                             </div>

//                             <button type="button"
//                                 class="btn btn-default idc-add-item"
//                                 id="idc-add-invoice-item">

//                                 <i class="fa fa-plus"></i>
//                                 Add Item

//                             </button>

//                         </td>
//                     </tr>

//                     <tr class="idc-total">
//                         <td>Total Invoice Value</td>
//                         <td>
//                             ${calculated_input("total_invoice_value")}
//                         </td>
//                     </tr>

//                 </tbody>

//             </table>


//             <!-- SECOND SECTION: DUTY CALCULATION -->

//             <div class="idc-section-title">
//                 Duty Calculation
//             </div>

//             <table class="idc-table">

//                 <thead>
//                     <tr>
//                         <th style="width:45%">Item</th>
//                         <th style="width:22%">Percentage</th>
//                         <th style="width:33%">Amount (INR)</th>
//                     </tr>
//                 </thead>

//                 <tbody>

//                     <tr>
//                         <td colspan="3">

//                             <div id="idc-duty-items"></div>

//                             <button type="button"
//                                 class="btn btn-default idc-add-item"
//                                 id="idc-add-duty-item">

//                                 <i class="fa fa-plus"></i>
//                                 Add Item

//                             </button>

//                         </td>
//                     </tr>

//                 </tbody>

//             </table>


//             <!-- SUMMARY -->

//             <table class="idc-table idc-summary">

//                 <tbody>

//                     <tr>
//                         <td style="width:70%">
//                             Base Total Invoice Value (INR)
//                         </td>
//                         <td>
//                             <span id="idc-base-total"></span>
//                         </td>
//                     </tr>

//                     <tr>
//                         <td>Total Duty Item Amount</td>
//                         <td>
//                             <span id="idc-duty-total"></span>
//                         </td>
//                     </tr>

//                     <tr class="idc-total">
//                         <td>Revised Assessable Value (INR)</td>
//                         <td>
//                             <span id="idc-revised-total"></span>
//                         </td>
//                     </tr>

//                 </tbody>

//             </table>

//         </div>

//     `);


//     // ==================================================
//     // 4. DYNAMIC ITEM ROWS
//     // ==================================================

//     const invoice_items = [];
//     const duty_items = [];


//     function create_item_row(container, item_array) {

//         const item_row = $(`
//             <div class="idc-dynamic-row">

//                 <div class="idc-item-link"></div>

//                 <input type="number"
//                     step="any"
//                     class="form-control idc-percentage"
//                     placeholder="">

//                 <input type="number"
//                     step="any"
//                     class="form-control idc-amount"
//                     placeholder="">

//                 <button type="button"
//                     class="btn btn-default idc-remove"
//                     title="Remove Item">

//                     <i class="fa fa-trash"></i>

//                 </button>

//             </div>
//         `);

//         wrapper.find(container).append(item_row);


//         // Item dropdown: enabled non-stock Items only

//         const item_control = frappe.ui.form.make_control({

//             df: {
//                 fieldtype: "Link",
//                 options: "Item",
//                 placeholder: __("Select Item"),

//                 get_query: function() {
//                     return {
//                         filters: {
//                             is_stock_item: 0,
//                             disabled: 0
//                         }
//                     };
//                 }
//             },

//             parent: item_row.find(".idc-item-link"),
//             render_input: true

//         });

//         item_control.refresh();


//         const entry = {

//             control: item_control,

//             percentage_input: item_row.find(".idc-percentage"),

//             amount_input: item_row.find(".idc-amount"),

//             wrapper: item_row,

//             last_edited: "amount"

//         };

//         item_array.push(entry);


//         entry.percentage_input.on("input", function() {
//             entry.last_edited = "percentage";
//             calculate();
//         });


//         entry.amount_input.on("input", function() {
//             entry.last_edited = "amount";
//             calculate();
//         });


//         item_control.$input.on("change", calculate);


//         item_row.find(".idc-remove").on("click", function() {

//             const index = item_array.indexOf(entry);

//             if (index !== -1) {
//                 item_array.splice(index, 1);
//             }

//             item_row.remove();
//             calculate();

//         });

//     }


//     // First section

//     wrapper.find("#idc-add-invoice-item").on("click", function() {
//         create_item_row("#idc-invoice-items", invoice_items);
//     });

//     create_item_row("#idc-invoice-items", invoice_items);


//     // Second section

//     wrapper.find("#idc-add-duty-item").on("click", function() {
//         create_item_row("#idc-duty-items", duty_items);
//     });

//     create_item_row("#idc-duty-items", duty_items);


//     // ==================================================
//     // 5. CALCULATION HELPERS
//     // ==================================================

//     function get(field) {
//         return flt(
//             wrapper.find(`[data-field="${field}"]`).val()
//         );
//     }

//     function set(field, value) {
//         wrapper.find(`[data-field="${field}"]`)
//             .val(round2(value).toFixed(2));
//     }


//     // Amount-first sequential calculation:
//     //
//     // 1. Manually entered Amount remains unchanged.
//     // 2. If Percentage is entered, calculate Amount
//     //    from the previous row's Amount.
//     // 3. An empty Percentage never overwrites Amount.
//     // 4. The next row uses the current row's Amount.

//     function calculate_rows(items, starting_value) {

//         let running_value = starting_value;

//         items.forEach(entry => {

//             const percentage_text =
//                 entry.percentage_input.val();

//             const amount_text =
//                 entry.amount_input.val();

//             const percentage_empty =
//                 percentage_text === "";

//             const amount_empty =
//                 amount_text === "";


//             // Both empty: skip this row without changing
//             // the calculation base.

//             if (percentage_empty && amount_empty) {
//                 return;
//             }


//             let amount = flt(amount_text);
//             const percentage = flt(percentage_text);


//             if (entry.last_edited === "amount") {

//                 // Amount manually entered.
//                 // Do not calculate or overwrite its Percentage.
//                 // The next row uses this Amount.

//                 amount = flt(amount_text);

//             } else if (!percentage_empty) {

//                 // Percentage entered.
//                 // Calculate Amount from previous row's Amount.

//                 amount = round2(
//                     running_value * percentage / 100
//                 );

//                 entry.amount_input.val(
//                     amount === 0 ? "" : amount.toFixed(2)
//                 );

//             } else {

//                 // Percentage blank, Amount already entered.
//                 // Preserve manual Amount.

//                 amount = flt(amount_text);

//             }


//             // This amount becomes the next row's base.

//             running_value = amount;

//         });


//         return items.reduce((total, entry) => {
//             return total + flt(entry.amount_input.val());
//         }, 0);

//     }


//     function get_invoice_additional_total() {

//         return invoice_items.reduce((total, entry) => {
//             return total + flt(entry.amount_input.val());
//         }, 0);

//     }


//     function get_duty_total() {

//         return duty_items.reduce((total, entry) => {
//             return total + flt(entry.amount_input.val());
//         }, 0);

//     }


//     function get_duty_amount_by_name(search_name) {

//         return duty_items.reduce((total, entry) => {

//             const item_name = (
//                 entry.control.get_value() || ""
//             ).toUpperCase();

//             if (item_name.includes(search_name)) {
//                 return total + flt(entry.amount_input.val());
//             }

//             return total;

//         }, 0);

//     }


//     function get_duty_percentage_by_name(search_name) {

//         const matching = duty_items.find(entry => {

//             const item_name = (
//                 entry.control.get_value() || ""
//             ).toUpperCase();

//             return item_name.includes(search_name);

//         });

//         return matching
//             ? flt(matching.percentage_input.val())
//             : 0;

//     }


//     // ==================================================
//     // 6. CALCULATE BOTH SECTIONS
//     // ==================================================

//     function calculate() {

//         // FIRST SECTION
//         // First row starts with Invoice Value.
//         // Manual Amount is allowed in the first row.
//         // Following Percentage uses previous Amount.

//         const invoice_value = get("invoice_value");

//         const invoice_additional_total =
//             calculate_rows(invoice_items, invoice_value);

//         const total_invoice_value =
//             invoice_value + invoice_additional_total;

//         set("total_invoice_value", total_invoice_value);


//         // Convert Total Invoice Value to INR.

//         const base_invoice_inr =
//             total_invoice_value * exchange_rate;

//         wrapper.find("#idc-base-total")
//             .text(round2(base_invoice_inr).toFixed(2));


//         // SECOND SECTION
//         // First row starts with Base Invoice Value in INR.
//         // Following rows use the previous Amount.

//         const duty_total =
//             calculate_rows(duty_items, base_invoice_inr);

//         wrapper.find("#idc-duty-total")
//             .text(round2(duty_total).toFixed(2));


//         const revised_assessable_value =
//             base_invoice_inr + duty_total;

//         wrapper.find("#idc-revised-total")
//             .text(round2(revised_assessable_value).toFixed(2));

//     }


//     // ==================================================
//     // 7. AUTOMATIC CALCULATION
//     // ==================================================

//     wrapper.on(
//         "input",
//         '[data-field="invoice_value"]',
//         calculate
//     );

//     calculate();


//     // ==================================================
//     // 8. MEDIUM POPUP SIZE
//     // ==================================================

//     dialog.$wrapper.find(".modal-dialog").css({

//         width: "760px",
//         maxWidth: "90%",
//         margin: "35px auto"

//     });

//     dialog.$wrapper.find(".modal-title").css({

//         fontSize: "16px",
//         fontWeight: "700"

//     });

//     dialog.$wrapper.find(".modal-header").css({

//         padding: "10px 15px"

//     });

//     dialog.$wrapper.find(".modal-body").css({

//         padding: "12px 15px",
//         maxHeight: "70vh",
//         overflowY: "auto"

//     });

//     dialog.$wrapper.find(".modal-footer").css({

//         padding: "8px 15px"

//     });

//     dialog.get_primary_btn().css({

//         fontSize: "12px",
//         padding: "6px 13px",
//         height: "31px"

//     });

// }




frappe.ui.form.on("Purchase Order Item", {
    custom_input_duty_calculation(frm, cdt, cdn) {
        open_input_duty_calculation(frm, locals[cdt][cdn]);
    }
});


async function open_input_duty_calculation(frm, row) {

    const round2 = value =>
        Math.round((flt(value) + Number.EPSILON) * 100) / 100;

    const esc = frappe.utils.escape_html;
    const currency = frm.doc.currency || "INR";
    const exchange_rate = flt(frm.doc.conversion_rate) || 1;


    // ==================================================
    // 1. LOAD CHILD DOCTYPE METADATA
    // ==================================================

    async function get_child_item_fieldname(child_doctype) {

        await frappe.model.with_doctype(child_doctype);

        const meta = frappe.get_meta(child_doctype);

        if (!meta || !Array.isArray(meta.fields)) {
            throw new Error(
                "Unable to load fields for " + child_doctype
            );
        }

        const item_field = meta.fields.find(df =>
            df.fieldtype === "Link" &&
            df.options === "Item"
        );

        if (!item_field) {
            throw new Error(
                "No Link field with Options = Item found in " +
                child_doctype
            );
        }

        return item_field.fieldname;
    }


    let additional_item_fieldname;
    let duty_item_fieldname;

    try {

        additional_item_fieldname =
            await get_child_item_fieldname(
                "Input Duty Additional Item"
            );

        duty_item_fieldname =
            await get_child_item_fieldname(
                "Input Duty Item"
            );

    } catch (error) {

        console.error("Child DocType metadata error:", error);

        frappe.msgprint({
            title: __("Child Table Configuration Error"),
            message: __(error.message),
            indicator: "red"
        });

        return;
    }


    function get_entry_item_value(entry) {

        return (
            (entry.control && entry.control.get_value()) ||
            (
                entry.control &&
                entry.control.$input &&
                entry.control.$input.val()
            ) ||
            ""
        );

    }


    function get_saved_item_value(child_row, fieldname) {

        return (
            child_row[fieldname] ||
            child_row.item_code ||
            child_row.item ||
            ""
        );

    }


    // ==================================================
    // 2. LOAD EXISTING CALCULATION
    // ==================================================

    let saved_doc = null;

    try {

        const existing = await frappe.call({
            method: "frappe.client.get_list",
            args: {
                doctype: "Input Duty Calculation",
                filters: {
                    reference_doctype: frm.doctype,
                    reference_name: frm.doc.name,
                    reference_item_row: row.name
                },
                fields: ["name"],
                order_by: "modified desc",
                limit_page_length: 1
            }
        });

        if (existing.message && existing.message.length) {

            const result = await frappe.call({
                method: "frappe.client.get",
                args: {
                    doctype: "Input Duty Calculation",
                    name: existing.message[0].name
                }
            });

            saved_doc = result.message || null;

        }

    } catch (error) {

        console.error(error);

        frappe.msgprint(
            __("Unable to load saved calculation.")
        );

        return;
    }


    // ==================================================
    // 3. CREATE DIALOG
    // ==================================================

    const dialog = new frappe.ui.Dialog({

        title: __("Input Duty Calculation"),

        fields: [
            {
                fieldtype: "HTML",
                fieldname: "duty_html"
            }
        ],

        // Always show Save Calculation

        primary_action_label: __("Save Calculation"),

        primary_action: async function() {

            calculate();

            const get = field => flt(
                wrapper.find(`[data-field="${field}"]`).val()
            );

            const invoice_value = get("invoice_value");

            const invoice_additional_total =
                get_invoice_additional_total();

            const total_invoice_value =
                invoice_value + invoice_additional_total;

            const base_invoice_inr =
                total_invoice_value * exchange_rate;

            const duty_total = get_duty_total();

            const revised_assessable_value =
                base_invoice_inr + duty_total;


            // ==================================================
            // COLLECT ADDITIONAL ITEMS
            // ==================================================

            const additional_items_data = invoice_items.map(entry => {

                const child_row = {

                    percentage: flt(
                        entry.percentage_input.val()
                    ),

                    amount: flt(
                        entry.amount_input.val()
                    )

                };

                child_row[additional_item_fieldname] =
                    get_entry_item_value(entry);

                return child_row;

            }).filter(item =>

                item[additional_item_fieldname] ||
                item.percentage ||
                item.amount

            );


            // ==================================================
            // COLLECT DUTY ITEMS
            // ==================================================

            const duty_items_data = duty_items.map(entry => {

                const child_row = {

                    percentage: flt(
                        entry.percentage_input.val()
                    ),

                    amount: flt(
                        entry.amount_input.val()
                    )

                };

                child_row[duty_item_fieldname] =
                    get_entry_item_value(entry);

                return child_row;

            }).filter(item =>

                item[duty_item_fieldname] ||
                item.percentage ||
                item.amount

            );


            // ==================================================
            // MAIN DOCTYPE VALUES
            // ==================================================

            const values = {

                doctype: "Input Duty Calculation",

                item_code: row.item_code,

                // Generic reference: one calculation per Item row per document
                reference_doctype: frm.doctype,
                reference_name: frm.doc.name,
                reference_item_row: row.name,

                currency: currency,

                exchange_rate: exchange_rate,

                invoice_value: invoice_value,

                misc_charges: invoice_additional_total,

                loading_charges: 0,

                total_invoice_value: total_invoice_value,

                freight: get_duty_amount_by_name("FREIGHT"),

                insurance_percentage:
                    get_duty_percentage_by_name("INSURANCE"),

                insurance_amount:
                    get_duty_amount_by_name("INSURANCE"),

                assessable_value: revised_assessable_value,

                custom_duty_percentage:
                    get_duty_percentage_by_name("CUSTOM DUTY"),

                custom_duty_amount:
                    get_duty_amount_by_name("CUSTOM DUTY"),

                sws_percentage:
                    get_duty_percentage_by_name("SWS"),

                sws_amount:
                    get_duty_amount_by_name("SWS"),

                igst_percentage:
                    get_duty_percentage_by_name("IGST"),

                igst_amount:
                    get_duty_amount_by_name("IGST"),

                total_duty: duty_total,

                // Child Tables

                additional_items: additional_items_data,

                duty_items: duty_items_data

            };


            // ==================================================
            // SAVE OR UPDATE
            // ==================================================

            try {

                dialog.get_primary_btn().prop("disabled", true);

                const doc_to_save = saved_doc
                    ? {
                        ...saved_doc,
                        ...values
                    }
                    : values;

                const response = await frappe.call({

                    method: saved_doc
                        ? "frappe.client.save"
                        : "frappe.client.insert",

                    args: {
                        doc: doc_to_save
                    },

                    freeze: true,

                    freeze_message: __(
                        "Saving Input Duty Calculation..."
                    )

                });

                if (response.message) {

                    saved_doc = response.message;

                    frappe.show_alert({
                        message: __(
                            "Input Duty Calculation Saved Successfully"
                        ),
                        indicator: "green"
                    });

                    dialog.hide();

                }

            } catch (error) {

                console.error(error);

                frappe.msgprint({

                    title: __("Save Failed"),

                    message: __(
                        "Unable to save Input Duty Calculation. Check the Child Table fieldnames, permissions and mandatory fields."
                    ),

                    indicator: "red"

                });

            } finally {

                dialog.get_primary_btn().prop("disabled", false);

            }

        }

    });


    dialog.show();

    const wrapper = dialog.fields_dict.duty_html.$wrapper;


    // ==================================================
    // 4. INPUT HELPERS
    // ==================================================

    const number_input = (field, value = "") => `
        <input type="number"
            step="any"
            class="form-control idc-input"
            data-field="${field}"
            value="${value}"
            placeholder="">
    `;

    const calculated_input = field => `
        <input type="text"
            class="form-control idc-calculated"
            data-field="${field}"
            value=""
            readonly>
    `;


    // ==================================================
    // 5. ORIGINAL POPUP UI
    // ==================================================

    wrapper.html(`

        <style>

            .idc-sheet {
                font-family: Arial, sans-serif;
                font-size: 13px;
                color: var(--text-color);
                line-height: 1.4;
            }

            .idc-section-title {
                font-size: 15px;
                font-weight: 700;
                margin: 13px 0 8px;
                padding-bottom: 6px;
                border-bottom: 1px solid var(--border-color);
            }

            .idc-table {
                width: 100%;
                border-collapse: separate;
                border-spacing: 0;
                table-layout: fixed;
                font-size: 12px;
            }

            .idc-table th,
            .idc-table td {
                border-right: 1px solid var(--border-color);
                border-bottom: 1px solid var(--border-color);
                padding: 5px 7px;
                height: 34px;
            }

            .idc-table th:first-child,
            .idc-table td:first-child {
                border-left: 1px solid var(--border-color);
            }

            .idc-table thead th {
                border-top: 1px solid var(--border-color);
                background: var(--subtle-fg);
                font-size: 12px;
                font-weight: 700;
                text-align: center;
            }

            .idc-table .form-control {
                height: 29px;
                min-height: 29px;
                font-size: 12px;
                padding: 3px 7px;
                border-radius: 4px;
                box-shadow: none;
            }

            .idc-total td {
                background: var(--subtle-fg);
                font-weight: 700;
            }

            .idc-dynamic-row {
                display: grid;
                grid-template-columns:
                    minmax(120px, 1.7fr)
                    minmax(65px, 0.7fr)
                    minmax(90px, 1fr)
                    29px;
                gap: 5px;
                align-items: center;
                margin-bottom: 5px;
            }

            .idc-dynamic-row .form-control {
                height: 29px;
                min-height: 29px;
                font-size: 12px;
                padding: 3px 6px;
                border-radius: 4px;
            }

            .idc-dynamic-row .idc-percentage,
            .idc-dynamic-row .idc-amount {
                text-align: right;
            }

            .idc-dynamic-row .idc-remove {
                width: 29px;
                height: 29px;
                padding: 2px;
            }

            .idc-add-item {
                height: 28px;
                padding: 3px 9px;
                font-size: 12px;
                margin-top: 3px;
            }

            .idc-summary {
                margin-top: 9px;
            }

            .idc-summary td:last-child {
                text-align: right;
                font-weight: 600;
            }

            @media(max-width: 550px) {
                .idc-dynamic-row {
                    grid-template-columns:
                        minmax(85px, 1.5fr)
                        minmax(55px, 0.7fr)
                        minmax(70px, 1fr)
                        27px;
                    gap: 3px;
                }
            }

        </style>


        <div class="idc-sheet">

            <!-- FIRST SECTION: INVOICE DETAILS -->

            <table class="idc-table">

                <thead>
                    <tr>
                        <th style="width:40%">Particulars</th>
                        <th>Amount (${esc(currency)})</th>
                    </tr>
                </thead>

                <tbody>

                    <tr>
                        <td>Invoice Value</td>
                        <td>
                            ${number_input(
                                "invoice_value",
                                saved_doc
                                    ? saved_doc.invoice_value
                                    : (row.amount || "")
                            )}
                        </td>
                    </tr>

                    <tr>
                        <td colspan="2">

                            <b>Additional Items</b>

                            <div id="idc-invoice-items"
                                style="margin-top:7px">
                            </div>

                            <button type="button"
                                class="btn btn-default idc-add-item"
                                id="idc-add-invoice-item">

                                <i class="fa fa-plus"></i>
                                Add Item

                            </button>

                        </td>
                    </tr>

                    <tr class="idc-total">
                        <td>Total Invoice Value</td>
                        <td>
                            ${calculated_input("total_invoice_value")}
                        </td>
                    </tr>

                </tbody>

            </table>


            <!-- SECOND SECTION: DUTY CALCULATION -->

            <div class="idc-section-title">
                Duty Calculation
            </div>

            <table class="idc-table">

                <thead>
                    <tr>
                        <th style="width:45%">Item</th>
                        <th style="width:22%">Percentage</th>
                        <th style="width:33%">Amount (INR)</th>
                    </tr>
                </thead>

                <tbody>

                    <tr>
                        <td colspan="3">

                            <div id="idc-duty-items"></div>

                            <button type="button"
                                class="btn btn-default idc-add-item"
                                id="idc-add-duty-item">

                                <i class="fa fa-plus"></i>
                                Add Item

                            </button>

                        </td>
                    </tr>

                </tbody>

            </table>


            <!-- SUMMARY -->

            <table class="idc-table idc-summary">

                <tbody>

                    <tr>
                        <td style="width:70%">
                            Base Total Invoice Value (INR)
                        </td>
                        <td>
                            <span id="idc-base-total"></span>
                        </td>
                    </tr>

                    <tr>
                        <td>Total Duty Item Amount</td>
                        <td>
                            <span id="idc-duty-total"></span>
                        </td>
                    </tr>

                    <tr class="idc-total">
                        <td>Revised Assessable Value (INR)</td>
                        <td>
                            <span id="idc-revised-total"></span>
                        </td>
                    </tr>

                </tbody>

            </table>

        </div>

    `);


    // ==================================================
    // 6. DYNAMIC ITEM ROWS
    // ==================================================

    const invoice_items = [];
    const duty_items = [];


    async function create_item_row(
        container,
        item_array,
        existing = {},
        child_item_fieldname = "item_code"
    ) {

        const item_row = $(`
            <div class="idc-dynamic-row">

                <div class="idc-item-link"></div>

                <input type="number"
                    step="any"
                    class="form-control idc-percentage"
                    placeholder="">

                <input type="number"
                    step="any"
                    class="form-control idc-amount"
                    placeholder="">

                <button type="button"
                    class="btn btn-default idc-remove"
                    title="Remove Item">

                    <i class="fa fa-trash"></i>

                </button>

            </div>
        `);

        wrapper.find(container).append(item_row);


        // Item dropdown

        const item_control = frappe.ui.form.make_control({

            df: {
                fieldtype: "Link",
                fieldname: "item_code",
                options: "Item",
                placeholder: __("Select Item"),

                get_query: function() {
                    return {
                        filters: {
                            is_stock_item: 0,
                            disabled: 0
                        }
                    };
                }
            },

            parent: item_row.find(".idc-item-link"),
            render_input: true

        });

        item_control.refresh();


        const entry = {

            control: item_control,

            percentage_input: item_row.find(".idc-percentage"),

            amount_input: item_row.find(".idc-amount"),

            wrapper: item_row,

            last_edited: existing.last_edited || "amount"

        };


        // Restore Percentage

        if (
            existing.percentage !== undefined &&
            existing.percentage !== null &&
            existing.percentage !== ""
        ) {

            entry.percentage_input.val(existing.percentage);

        }


        // Restore Amount

        if (
            existing.amount !== undefined &&
            existing.amount !== null &&
            existing.amount !== ""
        ) {

            entry.amount_input.val(existing.amount);

        }


        item_array.push(entry);


        // Restore Item

        const saved_item_code = get_saved_item_value(
            existing,
            child_item_fieldname
        );

        if (saved_item_code) {
            await item_control.set_value(saved_item_code);
        }


        // Percentage change

        entry.percentage_input.on("input", function() {
            entry.last_edited = "percentage";
            calculate();
        });


        // Amount change

        entry.amount_input.on("input", function() {
            entry.last_edited = "amount";
            calculate();
        });


        item_control.$input.on("change", calculate);


        // Remove row

        item_row.find(".idc-remove").on("click", function() {

            const index = item_array.indexOf(entry);

            if (index !== -1) {
                item_array.splice(index, 1);
            }

            item_row.remove();

            calculate();

        });

    }


    // ==================================================
    // 7. RESTORE ADDITIONAL ITEMS
    // ==================================================

    wrapper.find("#idc-add-invoice-item").on(
        "click",
        async function() {

            await create_item_row(
                "#idc-invoice-items",
                invoice_items,
                {},
                additional_item_fieldname
            );

        }
    );


    if (
        saved_doc &&
        saved_doc.additional_items &&
        saved_doc.additional_items.length
    ) {

        for (const saved_row of saved_doc.additional_items) {

            await create_item_row(
                "#idc-invoice-items",
                invoice_items,
                saved_row,
                additional_item_fieldname
            );

        }

    } else {

        await create_item_row(
            "#idc-invoice-items",
            invoice_items,
            {},
            additional_item_fieldname
        );

    }


    // ==================================================
    // 8. RESTORE DUTY ITEMS
    // ==================================================

    wrapper.find("#idc-add-duty-item").on(
        "click",
        async function() {

            await create_item_row(
                "#idc-duty-items",
                duty_items,
                {},
                duty_item_fieldname
            );

        }
    );


    if (
        saved_doc &&
        saved_doc.duty_items &&
        saved_doc.duty_items.length
    ) {

        for (const saved_row of saved_doc.duty_items) {

            await create_item_row(
                "#idc-duty-items",
                duty_items,
                saved_row,
                duty_item_fieldname
            );

        }

    } else if (saved_doc) {

        // Legacy calculations created before Child Tables

        const legacy_rows = [

            {
                percentage: 0,
                amount: saved_doc.freight || 0,
                last_edited: "amount"
            },

            {
                percentage: saved_doc.insurance_percentage || 0,
                amount: saved_doc.insurance_amount || 0,
                last_edited: "amount"
            },

            {
                percentage: saved_doc.custom_duty_percentage || 0,
                amount: saved_doc.custom_duty_amount || 0,
                last_edited: "amount"
            },

            {
                percentage: saved_doc.sws_percentage || 0,
                amount: saved_doc.sws_amount || 0,
                last_edited: "amount"
            },

            {
                percentage: saved_doc.igst_percentage || 0,
                amount: saved_doc.igst_amount || 0,
                last_edited: "amount"
            }

        ];


        for (const saved_row of legacy_rows) {

            if (
                flt(saved_row.percentage) ||
                flt(saved_row.amount)
            ) {

                await create_item_row(
                    "#idc-duty-items",
                    duty_items,
                    saved_row,
                    duty_item_fieldname
                );

            }

        }


        if (!duty_items.length) {

            await create_item_row(
                "#idc-duty-items",
                duty_items,
                {},
                duty_item_fieldname
            );

        }

    } else {

        await create_item_row(
            "#idc-duty-items",
            duty_items,
            {},
            duty_item_fieldname
        );

    }


    // ==================================================
    // 9. CALCULATION HELPERS
    // ==================================================

    function get(field) {

        return flt(
            wrapper.find(`[data-field="${field}"]`).val()
        );

    }


    function set(field, value) {

        wrapper.find(`[data-field="${field}"]`)
            .val(round2(value).toFixed(2));

    }


    // Amount-first sequential calculation

    function calculate_rows(items, starting_value) {

        let running_value = starting_value;

        items.forEach(entry => {

            const percentage_text =
                entry.percentage_input.val();

            const amount_text =
                entry.amount_input.val();

            const percentage_empty =
                percentage_text === "";

            const amount_empty =
                amount_text === "";


            if (percentage_empty && amount_empty) {
                return;
            }


            let amount = flt(amount_text);

            const percentage = flt(percentage_text);


            if (entry.last_edited === "amount") {

                amount = flt(amount_text);

            } else if (!percentage_empty) {

                amount = round2(
                    running_value * percentage / 100
                );

                entry.amount_input.val(
                    amount === 0 ? "" : amount.toFixed(2)
                );

            } else {

                amount = flt(amount_text);

            }


            running_value = amount;

        });


        return items.reduce((total, entry) => {

            return total + flt(entry.amount_input.val());

        }, 0);

    }


    function get_invoice_additional_total() {

        return invoice_items.reduce((total, entry) => {

            return total + flt(entry.amount_input.val());

        }, 0);

    }


    function get_duty_total() {

        return duty_items.reduce((total, entry) => {

            return total + flt(entry.amount_input.val());

        }, 0);

    }


    function get_duty_amount_by_name(search_name) {

        return duty_items.reduce((total, entry) => {

            const item_name = (
                get_entry_item_value(entry) || ""
            ).toUpperCase();

            if (item_name.includes(search_name)) {

                return total + flt(
                    entry.amount_input.val()
                );

            }

            return total;

        }, 0);

    }


    function get_duty_percentage_by_name(search_name) {

        const matching = duty_items.find(entry => {

            const item_name = (
                get_entry_item_value(entry) || ""
            ).toUpperCase();

            return item_name.includes(search_name);

        });

        return matching
            ? flt(matching.percentage_input.val())
            : 0;

    }


    // ==================================================
    // 10. CALCULATE BOTH SECTIONS
    // ==================================================

    function calculate() {

        // FIRST SECTION

        const invoice_value = get("invoice_value");

        const invoice_additional_total =
            calculate_rows(invoice_items, invoice_value);

        const total_invoice_value =
            invoice_value + invoice_additional_total;

        set("total_invoice_value", total_invoice_value);


        // Convert Total Invoice Value to INR

        const base_invoice_inr =
            total_invoice_value * exchange_rate;

        wrapper.find("#idc-base-total")
            .text(round2(base_invoice_inr).toFixed(2));


        // SECOND SECTION

        const duty_total =
            calculate_rows(duty_items, base_invoice_inr);

        wrapper.find("#idc-duty-total")
            .text(round2(duty_total).toFixed(2));


        const revised_assessable_value =
            base_invoice_inr + duty_total;

        wrapper.find("#idc-revised-total")
            .text(round2(revised_assessable_value).toFixed(2));

    }


    // ==================================================
    // 11. AUTOMATIC CALCULATION
    // ==================================================

    wrapper.on(
        "input",
        '[data-field="invoice_value"]',
        calculate
    );

    calculate();


    // ==================================================
    // 12. POPUP SIZE
    // ==================================================

    dialog.$wrapper.find(".modal-dialog").css({

        width: "760px",
        maxWidth: "90%",
        margin: "35px auto"

    });

    dialog.$wrapper.find(".modal-title").css({

        fontSize: "16px",
        fontWeight: "700"

    });

    dialog.$wrapper.find(".modal-header").css({

        padding: "10px 15px"

    });

    dialog.$wrapper.find(".modal-body").css({

        padding: "12px 15px",
        maxHeight: "70vh",
        overflowY: "auto"

    });

    dialog.$wrapper.find(".modal-footer").css({

        padding: "8px 15px"

    });

    dialog.get_primary_btn().css({

        fontSize: "12px",
        padding: "6px 13px",
        height: "31px"

    });

}



// ==================================================
// INPUT DUTY CALCULATION: TEMPORARY REFERENCE SYNC
// ==================================================

function register_input_duty_reference_sync(parent_doctype) {

    frappe.ui.form.on(parent_doctype, {

        // Capture temporary document and Item row names
        before_save(frm) {

            frm.__idc_reference_snapshot = {
                old_docname: frm.doc.name,

                rows: (frm.doc.items || []).map(row => ({
                    old_name: row.name,
                    idx: row.idx,
                    item_code: row.item_code
                }))
            };

        },

        // Update saved calculations after parent document is saved
        async after_save(frm) {

            const snapshot = frm.__idc_reference_snapshot;

            if (!snapshot || !snapshot.old_docname) {
                return;
            }

            // No need to update an already-saved document
            if (snapshot.old_docname === frm.doc.name) {
                return;
            }

            try {

                const result = await frappe.call({
                    method: "frappe.client.get_list",
                    args: {
                        doctype: "Input Duty Calculation",
                        filters: {
                            reference_doctype: parent_doctype,
                            reference_name: snapshot.old_docname
                        },
                        fields: ["name", "reference_item_row"],
                        limit_page_length: 1000
                    }
                });

                const calculations = result.message || [];

                for (const calculation of calculations) {

                    const old_row = snapshot.rows.find(
                        row => row.old_name === calculation.reference_item_row
                    );

                    if (!old_row) {
                        console.warn(
                            "Could not match Input Duty Calculation Item row:",
                            calculation.name
                        );
                        continue;
                    }

                    // Find the corresponding Item row after parent save
                    const current_row = (frm.doc.items || []).find(
                        row => cint(row.idx) === cint(old_row.idx)
                    );

                    if (!current_row) {
                        console.warn(
                            "Could not find saved parent Item row:",
                            calculation.name
                        );
                        continue;
                    }

                    // Get existing calculation
                    const doc_result = await frappe.call({
                        method: "frappe.client.get",
                        args: {
                            doctype: "Input Duty Calculation",
                            name: calculation.name
                        }
                    });

                    const calculation_doc = doc_result.message;

                    // Update permanent references
                    calculation_doc.reference_doctype = parent_doctype;
                    calculation_doc.reference_name = frm.doc.name;
                    calculation_doc.reference_item_row = current_row.name;

                    // Save updated calculation
                    await frappe.call({
                        method: "frappe.client.save",
                        args: {
                            doc: calculation_doc
                        }
                    });

                }

                console.log(
                    "Input Duty Calculation references updated:",
                    parent_doctype,
                    frm.doc.name
                );

                delete frm.__idc_reference_snapshot;

            } catch (error) {

                console.error(
                    "Input Duty Calculation reference update failed:",
                    error
                );

                frappe.msgprint({
                    title: __("Reference Update Failed"),
                    message: __(
                        "The parent document was saved, but some Input Duty Calculation references could not be updated. Please check the browser console."
                    ),
                    indicator: "red"
                });

            }

        }

    });

}