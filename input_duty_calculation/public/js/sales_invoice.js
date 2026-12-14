

// frappe.ui.form.on("Sales Invoice Item", {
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
//     // 1. LOAD CHILD DOCTYPE METADATA
//     // ==================================================

//     async function get_child_item_fieldname(child_doctype) {

//         await frappe.model.with_doctype(child_doctype);

//         const meta = frappe.get_meta(child_doctype);

//         if (!meta || !Array.isArray(meta.fields)) {
//             throw new Error(
//                 "Unable to load fields for " + child_doctype
//             );
//         }

//         const item_field = meta.fields.find(df =>
//             df.fieldtype === "Link" &&
//             df.options === "Item"
//         );

//         if (!item_field) {
//             throw new Error(
//                 "No Link field with Options = Item found in " +
//                 child_doctype
//             );
//         }

//         return item_field.fieldname;
//     }


//     let additional_item_fieldname;
//     let duty_item_fieldname;

//     try {

//         additional_item_fieldname =
//             await get_child_item_fieldname(
//                 "Input Duty Additional Item"
//             );

//         duty_item_fieldname =
//             await get_child_item_fieldname(
//                 "Input Duty Item"
//             );

//     } catch (error) {

//         console.error("Child DocType metadata error:", error);

//         frappe.msgprint({
//             title: __("Child Table Configuration Error"),
//             message: __(error.message),
//             indicator: "red"
//         });

//         return;
//     }


//     function get_entry_item_value(entry) {

//         return (
//             (entry.control && entry.control.get_value()) ||
//             (
//                 entry.control &&
//                 entry.control.$input &&
//                 entry.control.$input.val()
//             ) ||
//             ""
//         );

//     }


//     function get_saved_item_value(child_row, fieldname) {

//         return (
//             child_row[fieldname] ||
//             child_row.item_code ||
//             child_row.item ||
//             ""
//         );

//     }


//     // ==================================================
//     // 2. LOAD EXISTING CALCULATION
//     // ==================================================

//     let saved_doc = null;

//     try {

//         const existing = await frappe.call({
//             method: "frappe.client.get_list",
//             args: {
//                 doctype: "Input Duty Calculation",
//                 filters: {
//                     reference_doctype: frm.doctype,
//                     reference_name: frm.doc.name,
//                     reference_item_row: row.name
//                 },
//                 fields: ["name"],
//                 order_by: "modified desc",
//                 limit_page_length: 1
//             }
//         });

//         if (existing.message && existing.message.length) {

//             const result = await frappe.call({
//                 method: "frappe.client.get",
//                 args: {
//                     doctype: "Input Duty Calculation",
//                     name: existing.message[0].name
//                 }
//             });

//             saved_doc = result.message || null;

//         }

//     } catch (error) {

//         console.error(error);

//         frappe.msgprint(
//             __("Unable to load saved calculation.")
//         );

//         return;
//     }


//     // ==================================================
//     // 3. CREATE DIALOG
//     // ==================================================

//     const dialog = new frappe.ui.Dialog({

//         title: __("Input Duty Calculation"),

//         fields: [
//             {
//                 fieldtype: "HTML",
//                 fieldname: "duty_html"
//             }
//         ],

//         // Always show Save Calculation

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


//             // ==================================================
//             // COLLECT ADDITIONAL ITEMS
//             // ==================================================

//             const additional_items_data = invoice_items.map(entry => {

//                 const child_row = {

//                     percentage: flt(
//                         entry.percentage_input.val()
//                     ),

//                     amount: flt(
//                         entry.amount_input.val()
//                     )

//                 };

//                 child_row[additional_item_fieldname] =
//                     get_entry_item_value(entry);

//                 return child_row;

//             }).filter(item =>

//                 item[additional_item_fieldname] ||
//                 item.percentage ||
//                 item.amount

//             );


//             // ==================================================
//             // COLLECT DUTY ITEMS
//             // ==================================================

//             const duty_items_data = duty_items.map(entry => {

//                 const child_row = {

//                     percentage: flt(
//                         entry.percentage_input.val()
//                     ),

//                     amount: flt(
//                         entry.amount_input.val()
//                     )

//                 };

//                 child_row[duty_item_fieldname] =
//                     get_entry_item_value(entry);

//                 return child_row;

//             }).filter(item =>

//                 item[duty_item_fieldname] ||
//                 item.percentage ||
//                 item.amount

//             );


//             // ==================================================
//             // MAIN DOCTYPE VALUES
//             // ==================================================

//             const values = {

//                 doctype: "Input Duty Calculation",

//                 item_code: row.item_code,

//                 // Generic reference: one calculation per Item row per document
//                 reference_doctype: frm.doctype,
//                 reference_name: frm.doc.name,
//                 reference_item_row: row.name,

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

//                 igst_percentage:
//                     get_duty_percentage_by_name("IGST"),

//                 igst_amount:
//                     get_duty_amount_by_name("IGST"),

//                 total_duty: duty_total,

//                 // Child Tables

//                 additional_items: additional_items_data,

//                 duty_items: duty_items_data

//             };


//             // ==================================================
//             // SAVE OR UPDATE
//             // ==================================================

//             try {

//                 dialog.get_primary_btn().prop("disabled", true);

//                 const doc_to_save = saved_doc
//                     ? {
//                         ...saved_doc,
//                         ...values
//                     }
//                     : values;

//                 const response = await frappe.call({

//                     method: saved_doc
//                         ? "frappe.client.save"
//                         : "frappe.client.insert",

//                     args: {
//                         doc: doc_to_save
//                     },

//                     freeze: true,

//                     freeze_message: __(
//                         "Saving Input Duty Calculation..."
//                     )

//                 });

//                 if (response.message) {

//                     saved_doc = response.message;

//                     frappe.show_alert({
//                         message: __(
//                             "Input Duty Calculation Saved Successfully"
//                         ),
//                         indicator: "green"
//                     });

//                     dialog.hide();

//                 }

//             } catch (error) {

//                 console.error(error);

//                 frappe.msgprint({

//                     title: __("Save Failed"),

//                     message: __(
//                         "Unable to save Input Duty Calculation. Check the Child Table fieldnames, permissions and mandatory fields."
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
//     // 4. INPUT HELPERS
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
//     // 5. ORIGINAL POPUP UI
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
//                             ${number_input(
//                                 "invoice_value",
//                                 saved_doc
//                                     ? saved_doc.invoice_value
//                                     : (row.amount || "")
//                             )}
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
//     // 6. DYNAMIC ITEM ROWS
//     // ==================================================

//     const invoice_items = [];
//     const duty_items = [];


//     async function create_item_row(
//         container,
//         item_array,
//         existing = {},
//         child_item_fieldname = "item_code"
//     ) {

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


//         // Item dropdown

//         const item_control = frappe.ui.form.make_control({

//             df: {
//                 fieldtype: "Link",
//                 fieldname: "item_code",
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

//             last_edited: existing.last_edited || "amount"

//         };


//         // Restore Percentage

//         if (
//             existing.percentage !== undefined &&
//             existing.percentage !== null &&
//             existing.percentage !== ""
//         ) {

//             entry.percentage_input.val(existing.percentage);

//         }


//         // Restore Amount

//         if (
//             existing.amount !== undefined &&
//             existing.amount !== null &&
//             existing.amount !== ""
//         ) {

//             entry.amount_input.val(existing.amount);

//         }


//         item_array.push(entry);


//         // Restore Item

//         const saved_item_code = get_saved_item_value(
//             existing,
//             child_item_fieldname
//         );

//         if (saved_item_code) {
//             await item_control.set_value(saved_item_code);
//         }


//         // Percentage change

//         entry.percentage_input.on("input", function() {
//             entry.last_edited = "percentage";
//             calculate();
//         });


//         // Amount change

//         entry.amount_input.on("input", function() {
//             entry.last_edited = "amount";
//             calculate();
//         });


//         item_control.$input.on("change", calculate);


//         // Remove row

//         item_row.find(".idc-remove").on("click", function() {

//             const index = item_array.indexOf(entry);

//             if (index !== -1) {
//                 item_array.splice(index, 1);
//             }

//             item_row.remove();

//             calculate();

//         });

//     }


//     // ==================================================
//     // 7. RESTORE ADDITIONAL ITEMS
//     // ==================================================

//     wrapper.find("#idc-add-invoice-item").on(
//         "click",
//         async function() {

//             await create_item_row(
//                 "#idc-invoice-items",
//                 invoice_items,
//                 {},
//                 additional_item_fieldname
//             );

//         }
//     );


//     if (
//         saved_doc &&
//         saved_doc.additional_items &&
//         saved_doc.additional_items.length
//     ) {

//         for (const saved_row of saved_doc.additional_items) {

//             await create_item_row(
//                 "#idc-invoice-items",
//                 invoice_items,
//                 saved_row,
//                 additional_item_fieldname
//             );

//         }

//     } else {

//         await create_item_row(
//             "#idc-invoice-items",
//             invoice_items,
//             {},
//             additional_item_fieldname
//         );

//     }


//     // ==================================================
//     // 8. RESTORE DUTY ITEMS
//     // ==================================================

//     wrapper.find("#idc-add-duty-item").on(
//         "click",
//         async function() {

//             await create_item_row(
//                 "#idc-duty-items",
//                 duty_items,
//                 {},
//                 duty_item_fieldname
//             );

//         }
//     );


//     if (
//         saved_doc &&
//         saved_doc.duty_items &&
//         saved_doc.duty_items.length
//     ) {

//         for (const saved_row of saved_doc.duty_items) {

//             await create_item_row(
//                 "#idc-duty-items",
//                 duty_items,
//                 saved_row,
//                 duty_item_fieldname
//             );

//         }

//     } else if (saved_doc) {

//         // Legacy calculations created before Child Tables

//         const legacy_rows = [

//             {
//                 percentage: 0,
//                 amount: saved_doc.freight || 0,
//                 last_edited: "amount"
//             },

//             {
//                 percentage: saved_doc.insurance_percentage || 0,
//                 amount: saved_doc.insurance_amount || 0,
//                 last_edited: "amount"
//             },

//             {
//                 percentage: saved_doc.custom_duty_percentage || 0,
//                 amount: saved_doc.custom_duty_amount || 0,
//                 last_edited: "amount"
//             },

//             {
//                 percentage: saved_doc.sws_percentage || 0,
//                 amount: saved_doc.sws_amount || 0,
//                 last_edited: "amount"
//             },

//             {
//                 percentage: saved_doc.igst_percentage || 0,
//                 amount: saved_doc.igst_amount || 0,
//                 last_edited: "amount"
//             }

//         ];


//         for (const saved_row of legacy_rows) {

//             if (
//                 flt(saved_row.percentage) ||
//                 flt(saved_row.amount)
//             ) {

//                 await create_item_row(
//                     "#idc-duty-items",
//                     duty_items,
//                     saved_row,
//                     duty_item_fieldname
//                 );

//             }

//         }


//         if (!duty_items.length) {

//             await create_item_row(
//                 "#idc-duty-items",
//                 duty_items,
//                 {},
//                 duty_item_fieldname
//             );

//         }

//     } else {

//         await create_item_row(
//             "#idc-duty-items",
//             duty_items,
//             {},
//             duty_item_fieldname
//         );

//     }


//     // ==================================================
//     // 9. CALCULATION HELPERS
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


//     // Amount-first sequential calculation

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


//             if (percentage_empty && amount_empty) {
//                 return;
//             }


//             let amount = flt(amount_text);

//             const percentage = flt(percentage_text);


//             if (entry.last_edited === "amount") {

//                 amount = flt(amount_text);

//             } else if (!percentage_empty) {

//                 amount = round2(
//                     running_value * percentage / 100
//                 );

//                 entry.amount_input.val(
//                     amount === 0 ? "" : amount.toFixed(2)
//                 );

//             } else {

//                 amount = flt(amount_text);

//             }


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
//                 get_entry_item_value(entry) || ""
//             ).toUpperCase();

//             if (item_name.includes(search_name)) {

//                 return total + flt(
//                     entry.amount_input.val()
//                 );

//             }

//             return total;

//         }, 0);

//     }


//     function get_duty_percentage_by_name(search_name) {

//         const matching = duty_items.find(entry => {

//             const item_name = (
//                 get_entry_item_value(entry) || ""
//             ).toUpperCase();

//             return item_name.includes(search_name);

//         });

//         return matching
//             ? flt(matching.percentage_input.val())
//             : 0;

//     }


//     // ==================================================
//     // 10. CALCULATE BOTH SECTIONS
//     // ==================================================

//     function calculate() {

//         // FIRST SECTION

//         const invoice_value = get("invoice_value");

//         const invoice_additional_total =
//             calculate_rows(invoice_items, invoice_value);

//         const total_invoice_value =
//             invoice_value + invoice_additional_total;

//         set("total_invoice_value", total_invoice_value);


//         // Convert Total Invoice Value to INR

//         const base_invoice_inr =
//             total_invoice_value * exchange_rate;

//         wrapper.find("#idc-base-total")
//             .text(round2(base_invoice_inr).toFixed(2));


//         // SECOND SECTION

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
//     // 11. AUTOMATIC CALCULATION
//     // ==================================================

//     wrapper.on(
//         "input",
//         '[data-field="invoice_value"]',
//         calculate
//     );

//     calculate();


//     // ==================================================
//     // 12. POPUP SIZE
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


// // ==================================================
// // INPUT DUTY CALCULATION: TEMPORARY REFERENCE SYNC
// // ==================================================

// function register_input_duty_reference_sync(parent_doctype) {

//     frappe.ui.form.on(parent_doctype, {

//         // Capture temporary document and Item row names
//         before_save(frm) {

//             frm.__idc_reference_snapshot = {
//                 old_docname: frm.doc.name,

//                 rows: (frm.doc.items || []).map(row => ({
//                     old_name: row.name,
//                     idx: row.idx,
//                     item_code: row.item_code
//                 }))
//             };

//         },

//         // Update saved calculations after parent document is saved
//         async after_save(frm) {

//             const snapshot = frm.__idc_reference_snapshot;

//             if (!snapshot || !snapshot.old_docname) {
//                 return;
//             }

//             // No need to update an already-saved document
//             if (snapshot.old_docname === frm.doc.name) {
//                 return;
//             }

//             try {

//                 const result = await frappe.call({
//                     method: "frappe.client.get_list",
//                     args: {
//                         doctype: "Input Duty Calculation",
//                         filters: {
//                             reference_doctype: parent_doctype,
//                             reference_name: snapshot.old_docname
//                         },
//                         fields: ["name", "reference_item_row"],
//                         limit_page_length: 1000
//                     }
//                 });

//                 const calculations = result.message || [];

//                 for (const calculation of calculations) {

//                     const old_row = snapshot.rows.find(
//                         row => row.old_name === calculation.reference_item_row
//                     );

//                     if (!old_row) {
//                         console.warn(
//                             "Could not match Input Duty Calculation Item row:",
//                             calculation.name
//                         );
//                         continue;
//                     }

//                     // Find the corresponding Item row after parent save
//                     const current_row = (frm.doc.items || []).find(
//                         row => cint(row.idx) === cint(old_row.idx)
//                     );

//                     if (!current_row) {
//                         console.warn(
//                             "Could not find saved parent Item row:",
//                             calculation.name
//                         );
//                         continue;
//                     }

//                     // Get existing calculation
//                     const doc_result = await frappe.call({
//                         method: "frappe.client.get",
//                         args: {
//                             doctype: "Input Duty Calculation",
//                             name: calculation.name
//                         }
//                     });

//                     const calculation_doc = doc_result.message;

//                     // Update permanent references
//                     calculation_doc.reference_doctype = parent_doctype;
//                     calculation_doc.reference_name = frm.doc.name;
//                     calculation_doc.reference_item_row = current_row.name;

//                     // Save updated calculation
//                     await frappe.call({
//                         method: "frappe.client.save",
//                         args: {
//                             doc: calculation_doc
//                         }
//                     });

//                 }

//                 console.log(
//                     "Input Duty Calculation references updated:",
//                     parent_doctype,
//                     frm.doc.name
//                 );

//                 delete frm.__idc_reference_snapshot;

//             } catch (error) {

//                 console.error(
//                     "Input Duty Calculation reference update failed:",
//                     error
//                 );

//                 frappe.msgprint({
//                     title: __("Reference Update Failed"),
//                     message: __(
//                         "The parent document was saved, but some Input Duty Calculation references could not be updated. Please check the browser console."
//                     ),
//                     indicator: "red"
//                 });

//             }

//         }

//     });

// }

// register_input_duty_reference_sync("Sales Invoice");




// (() => {


// frappe.ui.form.on("Sales Invoice Item", {
//     custom_input_duty_calculation(frm, cdt, cdn) {
//         open_input_duty_calculation(frm, locals[cdt][cdn]);
//     }
// });


// async function open_input_duty_calculation(frm, row) {
//     const num = v => Number.isFinite(Number(v)) ? Number(v) : 0;
//     const round = v => Math.round((v + Number.EPSILON) * 100) / 100;
//     const fmt = v => new Intl.NumberFormat('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(v);
//     const fmtInvoice = v => new Intl.NumberFormat('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 6}).format(v);
//     const esc = v => frappe.utils.escape_html(String(v == null ? '' : v));
//     const currency = frm.doc.currency || 'INR';
//     const exchange = num(frm.doc.conversion_rate) || 1;
//     const invoice = Number(frm.doc.base_total);
//     if (frm.doc.base_total == null || !Number.isFinite(invoice)) {
//         frappe.msgprint(__('Company currency base_total is unavailable. Please calculate the document totals first.'));
//         return;
//     }
//     if (invoice < 0) { frappe.msgprint(__('Negative invoice totals are not supported by this duty calculator.')); return; }
//     // Company currency amounts must already be INR. Never convert base_total again.
//     if (frm.doc.company_currency && frm.doc.company_currency !== 'INR') { frappe.msgprint(__('This calculator requires an INR company currency.')); return; }
//     try {
//         if (frm.doc.company) {
//             const company = await frappe.db.get_value('Company', frm.doc.company, 'default_currency');
//             if (company.message && company.message.default_currency && company.message.default_currency !== 'INR') {
//                 frappe.msgprint(__('This calculator requires an INR company currency.')); return;
//             }
//         }
//     } catch (e) { console.warn('Could not verify company currency', e); }

//     const classify = name => {
//         const s = String(name || '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
//         if (/\bIGST\b|INTEGRATED.*GST/.test(s)) return 'igst';
//         if (/\bSWS\b|SOCIAL WELFARE/.test(s)) return 'sws';
//         if (/\bBCD\b|BASIC CUSTOM|CUSTOMS? DUTY/.test(s)) return 'bcd';
//         if (/FREIGHT/.test(s)) return 'freight';
//         if (/INSURANCE/.test(s)) return 'insurance';
//         if (/MISC|LOADING/.test(s) && !/UNLOADING/.test(s)) return /LOADING/.test(s) ? 'loading' : 'misc';
//         return 'other';
//     };
//     const itemField = async dt => {
//         await frappe.model.with_doctype(dt);
//         const f = frappe.get_meta(dt).fields.find(x => x.fieldtype === 'Link' && x.options === 'Item');
//         if (!f) throw new Error('Missing Item Link in ' + dt);
//         return f.fieldname;
//     };
//     function resolveOtherChargesField(meta) {
//         const fields = meta.fields.filter(x => x.fieldtype === 'Table' && x.options === 'Other Charges');
//         if (fields.length !== 1) throw new Error('Input Duty Calculation must have exactly one Table field with Options = Other Charges. Found: ' + fields.map(x => x.fieldname).join(', '));
//         return fields[0].fieldname;
//     }
//     let af, of, df, saved, otherField;
//     try {
//         [af, of, df] = await Promise.all([itemField('Input Duty Additional Item'), itemField('Other Charges'), itemField('Input Duty Item')]);
//         await frappe.model.with_doctype('Input Duty Calculation');
//         otherField = resolveOtherChargesField(frappe.get_meta('Input Duty Calculation'));
//         const otherMeta = frappe.get_meta('Other Charges');
//         if (of !== 'item' || !otherMeta.fields.some(x => x.fieldname === 'percentage' && x.fieldtype === 'Float') || !otherMeta.fields.some(x => x.fieldname === 'amount' && x.fieldtype === 'Currency')) {
//             throw new Error('Other Charges requires item (Link to Item), percentage (Float) and amount (Currency).');
//         }
//         const res = await frappe.call({method:'frappe.client.get_list', args:{doctype:'Input Duty Calculation', filters:{reference_doctype:frm.doctype, reference_name:frm.doc.name, reference_item_row:row.name},fields:['name'],order_by:'modified desc',limit_page_length:1}});
//         if (res.message && res.message.length) saved = (await frappe.call({method:'frappe.client.get',args:{doctype:'Input Duty Calculation',name:res.message[0].name}})).message;
//     } catch (e) { console.error(e); frappe.msgprint(__('Unable to load calculation. Verify Other Charges and its Table field on Input Duty Calculation. See browser console for details.')); return; }

//     // India Compliance renders the GST breakup as HTML. Read matching HSN rates;
//     // if the table is not available use explicit item-level IGST rates, never assume 18%.
//     function getGstRates() {
//         const rates = new Map();
//         const fields = ['custom_gst_breakup_table', 'gst_breakup_table', 'other_charges_calculation'];
//         for (const f of fields) {
//             const html = frm.doc[f] || (frm.fields_dict[f] && frm.fields_dict[f].$wrapper && frm.fields_dict[f].$wrapper.html());
//             if (!html) continue;
//             const parsed = new DOMParser().parseFromString(String(html), 'text/html');
//             for (const table of parsed.querySelectorAll('table')) {
//                 const headers = Array.from(table.querySelectorAll('tr')).find(tr => Array.from(tr.cells).some(c => /HSN/i.test(c.textContent)) && Array.from(tr.cells).some(c => /IGST/i.test(c.textContent)));
//                 if (!headers) continue;
//                 const cells = Array.from(headers.cells);
//                 const hi = cells.findIndex(c => /HSN/i.test(c.textContent));
//                 const ii = cells.findIndex(c => /IGST/i.test(c.textContent));
//                 for (const tr of table.querySelectorAll('tr')) {
//                     if (tr === headers || !tr.cells[hi] || !tr.cells[ii]) continue;
//                     const hsn = tr.cells[hi].textContent.trim();
//                     const m = tr.cells[ii].textContent.match(/(-?\d+(?:\.\d+)?)\s*%/);
//                     if (!hsn || !m) continue;
//                     const r = Number(m[1]);
//                     if (r < 0 || r > 100) continue;
//                     if (rates.has(hsn) && rates.get(hsn) !== r) rates.set(hsn, null);
//                     else rates.set(hsn, r);
//                 }
//             }
//             if (rates.size) break;
//         }
//         const rows = (frm.doc.items || []).map(it => {
//             const hsn = String(it.gst_hsn_code || it.hsn_code || '').trim();
//             let rate = rates.has(hsn) ? rates.get(hsn) : null;
//             let source = rates.has(hsn) ? 'GST Breakup' : 'Not available';
//             if (rate == null && it.igst_rate !== undefined && it.igst_rate !== null && it.igst_rate !== '') {
//                 const r = Number(it.igst_rate);
//                 if (Number.isFinite(r) && r >= 0 && r <= 100) { rate = r; source = 'Item GST details'; }
//             }
//             return {hsn: hsn || it.item_code || '—', rate, source, weight: Math.max(0, num(it.base_amount))};
//         });
//         const grouped = new Map();
//         for (const r of rows) {
//             const key = JSON.stringify([r.hsn,r.rate,r.source]);
//             if (!grouped.has(key)) grouped.set(key,{...r}); else grouped.get(key).weight += r.weight;
//         }
//         return [...grouped.values()];
//     }
//     const gstRows = getGstRates();
//     const additional = [], other = [], duty = [];
//     let ready = false, totals, busy = false, pendingLinks = 0;
//     const dialog = new frappe.ui.Dialog({title:__('Input Duty Calculation'), size:'extra-large', fields:[{fieldtype:'HTML',fieldname:'duty_html'}],primary_action_label:__('Save Calculation'), primary_action:save});
//     const $w = dialog.fields_dict.duty_html.$wrapper;
//     const section = (id,title,subtitle) => `<section class="idc-panel"><div class="idc-section"><div><h5>${title}</h5><small>${subtitle}</small></div><button type="button" class="btn btn-default btn-sm idc-add" data-add="${id}">+ Add Item</button></div><div class="idc-scroll"><table class="idc-grid"><thead><tr><th>Item</th><th>Calculation basis</th><th>Percentage (%)</th><th>Amount (INR)</th><th></th></tr></thead><tbody data-rows="${id}"></tbody></table></div><div class="idc-subtotal"><span>${title} Total</span><strong data-out="${id}_total">—</strong></div></section>`;
//     $w.html(`<style>
//     .idc-shell{font-size:13px;color:var(--text-color);display:grid;gap:14px}.idc-shell h5{font-size:14px;margin:0 0 3px;font-weight:650}.idc-shell small{color:var(--text-muted);font-size:11px}.idc-banner{padding:14px 16px;background:var(--subtle-fg);border:1px solid var(--border-color);border-radius:10px;display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}.idc-banner strong{font-size:20px;font-variant-numeric:tabular-nums}.idc-panel{border:1px solid var(--border-color);border-radius:9px;background:var(--card-bg,var(--fg-color));overflow:visible}.idc-section{padding:13px 15px;display:flex;align-items:center;justify-content:space-between;gap:8px}.idc-grid{width:100%;border-collapse:collapse;table-layout:fixed;font-size:12px}.idc-grid th{background:var(--subtle-fg);color:var(--text-muted);font-weight:600;text-align:left}.idc-grid td,.idc-grid th{padding:9px 10px;border-top:1px solid var(--border-color);vertical-align:middle}.idc-grid th:nth-child(1){width:32%}.idc-grid th:nth-child(2){width:27%}.idc-grid th:nth-child(3){width:16%}.idc-grid th:nth-child(4){width:20%}.idc-grid th:last-child{width:5%;padding:5px}.idc-grid .form-control{height:31px;min-height:31px;font-size:12px;margin:0;border-radius:5px}.idc-grid input[type=number]{text-align:right;font-variant-numeric:tabular-nums}.idc-grid .frappe-control,.idc-grid .form-group{margin:0!important;padding:0!important}.idc-grid .control-label,.idc-grid .help-box{display:none}.idc-basis{font-size:11px;color:var(--text-muted);line-height:1.3}.idc-remove{padding:4px 7px;color:var(--text-muted)}.idc-subtotal{display:flex;justify-content:space-between;padding:11px 15px;background:var(--subtle-fg);border-top:1px solid var(--border-color);border-radius:0 0 8px 8px}.idc-details{width:100%;border-collapse:collapse}.idc-details td{padding:10px 15px;border-top:1px solid var(--border-color)}.idc-details td:last-child{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}.idc-emphasis{background:var(--subtle-fg);font-weight:650}.idc-note{font-size:12px;color:var(--text-muted);padding:0 2px;line-height:1.5}.idc-warning{color:var(--text-color);border-left:3px solid #d69e2e;padding:8px 12px;background:var(--subtle-fg);border-radius:4px;font-size:12px}.idc-final{padding:16px;background:#173c39;color:#fff;border-radius:9px;display:flex;justify-content:space-between;align-items:center;gap:8px}.idc-final strong{font-size:23px;font-variant-numeric:tabular-nums}.idc-gst{width:100%;border-collapse:collapse;font-size:12px}.idc-gst th,.idc-gst td{padding:9px 12px;border-top:1px solid var(--border-color);text-align:right}.idc-gst th{background:var(--subtle-fg);color:var(--text-muted)}.idc-gst th:first-child,.idc-gst td:first-child{text-align:left}.idc-mode{font-size:10px;color:var(--text-muted);display:block;margin-top:3px;text-align:right}.idc-link{min-width:0}.idc-shell button{white-space:nowrap}.idc-scroll{overflow:visible}@media(max-width:650px){.idc-grid td,.idc-grid th{padding:5px 4px}.idc-grid .form-control{padding:3px;font-size:11px}.idc-grid th:nth-child(2){width:23%}.idc-grid th:last-child{width:9%}.idc-section{padding:10px}.idc-banner strong,.idc-final strong{font-size:18px}}
//     </style><div class="idc-shell">
//     <div class="idc-banner"><div><small>DOCUMENT • ${esc(frm.doc.name)}</small><h5>${esc(row.item_code || '')}</h5><small>Company currency · INR</small></div><div><small>Invoice Value (base_total)</small><br><strong>₹ ${fmtInvoice(invoice)}</strong></div></div>
//     ${(frm.doc.items || []).length > 1 ? '<div class="idc-warning">Document-wide calculation: this uses the full base_total, not the selected line. Do not add totals from multiple item popups together.</div>' : ''}
//     <section class="idc-panel"><div class="idc-section"><div><h5>Invoice Details</h5><small>All monetary values are in INR</small></div></div><table class="idc-details">
//     <tr><td>Invoice Value</td><td>₹ ${fmtInvoice(invoice)}</td></tr></table></section>
//     ${section('additional','Additional Items','Invoice adjustments, including miscellaneous and loading charges.')}
//     <section class="idc-panel"><table class="idc-details"><tr class="idc-emphasis"><td>Total Invoice Value</td><td data-out="invoice_total">—</td></tr><tr><td>Exchange Rate</td><td>1 ${esc(currency)} = ₹ ${esc(exchange.toLocaleString('en-IN',{maximumFractionDigits:8}))}</td></tr><tr><td>Transaction Currency</td><td>${esc(currency)}</td></tr></table></section>
//     ${section('other','Other Charges','Freight, insurance and other assessable charges, calculated after Total Invoice Value.')}
//     <section class="idc-panel"><table class="idc-details"><tr class="idc-emphasis"><td>Assessable Value</td><td data-out="assessable">—</td></tr></table></section>
//     ${section('duty','Duty Calculation','Customs duty on assessable value; SWS on customs duty. Other duty percentages use assessable value.')}
//     <section class="idc-panel"><table class="idc-details"><tr class="idc-emphasis"><td>IGST Assessable Value</td><td data-out="igst_base">—</td></tr></table></section>
//     <section class="idc-panel" data-igst-summary hidden><div class="idc-subtotal" style="border-top:0;border-radius:8px"><span>IGST <small data-igst-rate></small></span><strong data-out="igst">—</strong></div></section>
//     <div data-warning></div><div class="idc-final"><div><div>Total Duty Payable</div><small style="color:#d2e5df">Customs Duty + SWS + Other Duties + IGST</small></div><strong data-out="total_duty">—</strong></div></div>`);
//     const out = (key,v) => $w.find(`[data-out="${key}"]`).text('₹ '+fmt(v));
//     const codeOf = e => e.control.get_value() || '';
//     const kindOf = e => classify(codeOf(e)+' '+(e.itemName || '')+' '+(e.legacyKind || ''));
//     const active = e => !!(codeOf(e) || e.p.val() !== '' || e.a.val() !== '');
//     async function addRow(group, existing = {}, field = group === 'additional' ? af : group === 'other' ? of : df) {
//         const list = group === 'additional' ? additional : group === 'other' ? other : duty;
//         const $tr = $('<tr><td class="idc-link"></td><td class="idc-basis">—</td><td><input aria-label="Percentage" type="number" min="0" step="any" class="form-control idc-p"><span class="idc-mode"></span></td><td><input aria-label="Amount INR" type="number" step="any" class="form-control idc-a"></td><td><button type="button" class="btn btn-default btn-xs idc-remove" aria-label="Remove item">×</button></td></tr>');
//         $w.find(`[data-rows="${group}"]`).append($tr);
//         const e = {tr:$tr,p:$tr.find('.idc-p'),a:$tr.find('.idc-a'),mode:existing.last_edited || (num(existing.percentage) !== 0 ? 'percentage':'amount'),legacyKind:existing.legacyKind || '',itemName:''};
//         const refreshItem = async () => {
//             const code = codeOf(e); const ticket = (e.ticket || 0)+1; e.ticket=ticket; e.itemName='';
//             if (code) {
//                 pendingLinks++;
//                 try { const r = await frappe.db.get_value('Item',code,'item_name'); if (e.ticket === ticket) { e.itemName=(r.message || {}).item_name || ''; e.legacyKind=''; } } catch(err) { console.warn(err); }
//                 finally { pendingLinks--; }
//             }
//             calculate();
//         };
//         e.control = frappe.ui.form.make_control({df:{fieldtype:'Link',fieldname:group === 'other' ? 'item' : field,options:'Item',placeholder:__('Select Item'),get_query:()=>({filters:{is_stock_item:0,disabled:0}}),onchange:refreshItem},parent:$tr.find('.idc-link'),render_input:true});
//         e.control.refresh(); list.push(e);
//         if (existing.percentage != null && existing.percentage !== '') e.p.val(existing.percentage);
//         if (existing.amount != null && existing.amount !== '') e.a.val(existing.amount);
//         e.p.on('input',()=>{e.mode='percentage';calculate();}); e.a.on('input',()=>{e.mode='amount';e.p.val('');calculate();});
//         $tr.find('.idc-remove').on('click',()=>{list.splice(list.indexOf(e),1);$tr.remove();calculate();});
//         const code=existing[field] || existing.item_code || existing.item || '';
//         if (code) { await e.control.set_value(code); await refreshItem(); }
//         calculate();
//     }
//     function calcRow(e,base,label) {
//         e.tr.find('.idc-basis').text(label);
//         e.tr.find('.idc-mode').text(e.mode === 'percentage' ? 'By percentage' : 'Fixed amount');
//         if (!active(e)) return 0;
//         let a=num(e.a.val());
//         if(e.mode==='percentage') { a=base*num(e.p.val())/100;e.a.val(round(a).toFixed(2)); }
//         e.calculatedAmount=a;
//         return a;
//     }
//     function calculate() {
//         if (!ready) return;
//         let misc=0,loading=0,adjustmentExtra=0,freight=0,insurance=0,extra=0,bcd=0,sws=0,otherDuty=0;
//         for(const e of additional) {
//             const k=kindOf(e), a=calcRow(e,invoice,'Invoice Value'); if(k==='misc') misc+=a; else if(k==='loading') loading+=a; else adjustmentExtra+=a;
//         }
//         const invoiceTotal=invoice+misc+loading+adjustmentExtra;
//         for(const e of other) {
//             const k=kindOf(e),a=calcRow(e,invoiceTotal,'Total Invoice Value'); if(k==='freight') freight+=a; else if(k==='insurance') insurance+=a; else extra+=a;
//         }
//         const assessable=invoiceTotal+freight+insurance+extra;
//         for(const e of duty.filter(e=>kindOf(e)!=='sws')) {const k=kindOf(e),a=calcRow(e,assessable,'Assessable Value'); if(k==='bcd') bcd+=a; else otherDuty+=a;}
//         for(const e of duty.filter(e=>kindOf(e)==='sws')) sws+=calcRow(e,bcd,'Customs Duty (BCD)');
//         const dutyBefore=bcd+sws+otherDuty, igstBase=assessable+dutyBefore;
//         const weight=gstRows.reduce((s,r)=>s+r.weight,0);
//         let igst=0, weightedTax=0, allocated=0, missing=!gstRows.length || (gstRows.length>1 && weight<=0);
//         gstRows.forEach((r,i)=>{
//             const base=i===gstRows.length-1?igstBase-allocated:(weight>0?igstBase*r.weight/weight:0);allocated+=base;
//             const a=r.rate==null?null:round(base*r.rate/100); if(a==null)missing=true;else {igst+=a;weightedTax+=base*r.rate/100;}
//         });
//         const igstRate=igstBase?weightedTax/igstBase*100:(weight>0?gstRows.reduce((s,r)=>s+r.weight*(r.rate||0),0)/weight:(gstRows[0]?.rate||0));
//         const distinctRates=new Set(gstRows.map(r=>r.rate));
//         $w.find('[data-igst-summary]').prop('hidden',missing);
//         $w.find('[data-igst-rate]').text(missing?'':`(${new Intl.NumberFormat('en-IN',{maximumFractionDigits:4}).format(igstRate)}%${distinctRates.size>1?' effective':''})`);
//         $w.find('[data-warning]').html(missing?'<div class="idc-warning">IGST rate or allocation is unavailable. Update the GST Breakup / item GST details before saving. No rate is assumed.</div>':'');
//         Object.entries({additional_total:misc+loading+adjustmentExtra,invoice_total:invoiceTotal,other_total:freight+insurance+extra,assessable,duty_total:dutyBefore,igst_base:igstBase,igst,total_duty:dutyBefore+igst}).forEach(([k,v])=>out(k,v));
//         if(missing){$w.find('[data-out="igst"],[data-out="total_duty"]').text('Pending');}
//         totals={misc,loading,adjustmentExtra,freight,insurance,extra,bcd,sws,otherDuty,invoiceTotal,assessable,igstBase,igst,igstRate,dutyBefore,totalDuty:round(dutyBefore+igst),missing};
//     }
//     function percent(list,kind) { return list.filter(e=>kindOf(e)===kind).reduce((s,e)=>s+(e.mode==='percentage'?num(e.p.val()):0),0); }
//     function children(list,field) { return list.filter(active).map(e=>({[field]:codeOf(e),percentage:e.mode==='percentage'?num(e.p.val()):0,amount:round(e.calculatedAmount == null ? num(e.a.val()) : e.calculatedAmount)})); }
//     async function save() {
//         if(!ready || busy || pendingLinks) { frappe.msgprint(__('Please allow the item details to finish loading.'));return; }
//         calculate();
//         if(totals.missing) {frappe.msgprint(__('GST rate is unavailable. Update the GST Breakup before saving.'));return;}
//         if([...additional,...other,...duty].some(e=>active(e)&&!codeOf(e))) {frappe.msgprint(__('Select an Item for each populated row.'));return;}
//         if(additional.some(e=>active(e)&&['freight','insurance','bcd','sws','igst'].includes(kindOf(e))) || other.some(e=>active(e)&&['misc','loading','bcd','sws','igst'].includes(kindOf(e))) || duty.some(e=>active(e)&&['misc','loading','freight','insurance','igst'].includes(kindOf(e)))) {frappe.msgprint(__('Place miscellaneous and loading in Additional Items; freight and insurance in Other Charges; customs duty and SWS in Duty Calculation. IGST is automatic.'));return;}
//         if([...additional,...other,...duty].some(e=>num(e.p.val())<0||num(e.p.val())>100||num(e.a.val())<0)){frappe.msgprint(__('Use non-negative amounts and percentages from 0 to 100.'));return;}
//         const t=totals;
//         const values={doctype:'Input Duty Calculation',item_code:row.item_code,reference_doctype:frm.doctype,reference_name:frm.doc.name,reference_item_row:row.name,currency,exchange_rate:exchange,invoice_value:invoice,misc_charges:t.misc,loading_charges:t.loading,total_invoice_value:t.invoiceTotal,freight:t.freight,insurance_percentage:percent(other,'insurance'),insurance_amount:t.insurance,assessable_value:t.assessable,custom_duty_percentage:percent(duty,'bcd'),custom_duty_amount:t.bcd,sws_percentage:percent(duty,'sws'),sws_amount:t.sws,igst_percentage:round(t.igstRate),igst_amount:t.igst,total_duty:t.totalDuty,additional_items:children(additional,af),[otherField]:children(other,of),duty_items:children(duty,df)};
//         busy=true;dialog.get_primary_btn().prop('disabled',true);
//         try {const r=await frappe.call({method:saved?'frappe.client.save':'frappe.client.insert',args:{doc:saved?{...saved,...values}:values},freeze:true,freeze_message:__('Saving Input Duty Calculation...')});if(r.message){saved=r.message;frappe.show_alert({message:__('Input Duty Calculation Saved Successfully'),indicator:'green'});dialog.hide();}}
//         catch(e){console.error(e);frappe.msgprint(__('Unable to save Input Duty Calculation. Check permissions and child table configuration.'));}
//         finally{busy=false;dialog.get_primary_btn().prop('disabled',false);}
//     }
//     dialog.show();dialog.$wrapper.find('.modal-dialog').css({width:'1000px',maxWidth:'96%',margin:'24px auto'});dialog.$wrapper.find('.modal-body').css({maxHeight:'75vh',overflowY:'auto'});dialog.get_primary_btn().prop('disabled',true);
//     $w.on('click','[data-add]',async function(){await addRow($(this).attr('data-add'));});
//     try {
//         // Old versions saved additional amounts in transaction currency, not INR.
//         // Detect the original item-based record; do not silently convert ambiguous records.
//         const legacy = saved && currency !== 'INR' && Math.abs(num(saved.invoice_value)-num(row.amount))<0.02 && Math.abs(num(saved.invoice_value)-invoice)>0.02;
//         if(saved && currency!=='INR' && Math.abs(num(saved.invoice_value)-invoice)>0.02) {
//             $w.find('.idc-banner').after(`<div class="idc-warning">Existing calculation used a different invoice value. ${legacy?'Old additional amounts are converted using the saved exchange rate.':'Review saved charge amounts; automatic currency conversion was not applied because the old basis is uncertain.'} Review all values before saving.</div>`);
//         }
//         async function savedKind(x, field) {
//             const code=x[field]||x.item_code||x.item||''; let name='';
//             if(code){try{name=((await frappe.db.get_value('Item',code,'item_name')).message||{}).item_name||'';}catch(e){console.warn(e);}}
//             return classify(code+' '+name);
//         }
//         for(const x of (saved && saved.additional_items || [])) {
//             const k=await savedKind(x,af);
//             const group=['freight','insurance'].includes(k)?'other':'additional';
//             await addRow(group,{...x,amount:legacy?round(num(x.amount)*(num(saved.exchange_rate)||exchange)):x.amount},af);
//         }
//         for(const x of (saved && saved[otherField] || [])) await addRow('other',x,of);
//         if(saved && (saved.additional_items||[]).length && !(saved[otherField]||[]).length) {
//             $w.find('.idc-banner').after('<div class="idc-warning">Review restored charges: identifiable freight/insurance were moved to Other Charges; unclassified additional items remain in Additional Items. Move them manually if necessary before saving.</div>');
//         }
//         for(const x of (saved && saved.duty_items || [])) {
//             const code=x[df]||x.item_code||x.item||''; let name='';
//             if(code){try{name=((await frappe.db.get_value('Item',code,'item_name')).message||{}).item_name||'';}catch(e){console.warn(e);}}
//             const k=classify(code+' '+name);
//             if(k==='igst') continue;
//             await addRow(['misc','loading'].includes(k)?'additional':['freight','insurance'].includes(k)?'other':'duty',x,df);
//         }
//         if(saved && !(saved.additional_items||[]).length && !(saved[otherField]||[]).length && !(saved.duty_items||[]).length){
//             for(const [group,kind,p,a] of [['additional','misc',0,saved.misc_charges],['additional','loading',0,saved.loading_charges],['other','freight',0,saved.freight],['other','insurance',saved.insurance_percentage,saved.insurance_amount],['duty','bcd',saved.custom_duty_percentage,saved.custom_duty_amount],['duty','sws',saved.sws_percentage,saved.sws_amount]]) if(num(p)||num(a)) await addRow(group,{legacyKind:kind==='bcd'?'BCD':kind,percentage:p,amount:legacy&&['misc','loading'].includes(kind)?round(num(a)*(num(saved.exchange_rate)||exchange)):a});
//         }
//         if(!additional.length) await addRow('additional');if(!other.length) await addRow('other');if(!duty.length) await addRow('duty');
//         ready=true;calculate();dialog.get_primary_btn().prop('disabled',false);
//     }catch(e){console.error(e);frappe.msgprint(__('Unable to restore calculation rows. Saving has been disabled to protect existing data.'));}
// }


// // ==================================================
// // INPUT DUTY CALCULATION: TEMPORARY REFERENCE SYNC
// // ==================================================

// function register_input_duty_reference_sync(parent_doctype) {

//     frappe.ui.form.on(parent_doctype, {

//         // Capture temporary document and Item row names
//         before_save(frm) {

//             frm.__idc_reference_snapshot = {
//                 old_docname: frm.doc.name,

//                 rows: (frm.doc.items || []).map(row => ({
//                     old_name: row.name,
//                     idx: row.idx,
//                     item_code: row.item_code
//                 }))
//             };

//         },

//         // Update saved calculations after parent document is saved
//         async after_save(frm) {

//             const snapshot = frm.__idc_reference_snapshot;

//             if (!snapshot || !snapshot.old_docname) {
//                 return;
//             }

//             // No need to update an already-saved document
//             if (snapshot.old_docname === frm.doc.name) {
//                 return;
//             }

//             try {

//                 const result = await frappe.call({
//                     method: "frappe.client.get_list",
//                     args: {
//                         doctype: "Input Duty Calculation",
//                         filters: {
//                             reference_doctype: parent_doctype,
//                             reference_name: snapshot.old_docname
//                         },
//                         fields: ["name", "reference_item_row"],
//                         limit_page_length: 1000
//                     }
//                 });

//                 const calculations = result.message || [];

//                 for (const calculation of calculations) {

//                     const old_row = snapshot.rows.find(
//                         row => row.old_name === calculation.reference_item_row
//                     );

//                     if (!old_row) {
//                         console.warn(
//                             "Could not match Input Duty Calculation Item row:",
//                             calculation.name
//                         );
//                         continue;
//                     }

//                     // Find the corresponding Item row after parent save
//                     const current_row = (frm.doc.items || []).find(
//                         row => cint(row.idx) === cint(old_row.idx)
//                     );

//                     if (!current_row) {
//                         console.warn(
//                             "Could not find saved parent Item row:",
//                             calculation.name
//                         );
//                         continue;
//                     }

//                     // Get existing calculation
//                     const doc_result = await frappe.call({
//                         method: "frappe.client.get",
//                         args: {
//                             doctype: "Input Duty Calculation",
//                             name: calculation.name
//                         }
//                     });

//                     const calculation_doc = doc_result.message;

//                     // Update permanent references
//                     calculation_doc.reference_doctype = parent_doctype;
//                     calculation_doc.reference_name = frm.doc.name;
//                     calculation_doc.reference_item_row = current_row.name;

//                     // Save updated calculation
//                     await frappe.call({
//                         method: "frappe.client.save",
//                         args: {
//                             doc: calculation_doc
//                         }
//                     });

//                 }

//                 console.log(
//                     "Input Duty Calculation references updated:",
//                     parent_doctype,
//                     frm.doc.name
//                 );

//                 delete frm.__idc_reference_snapshot;

//             } catch (error) {

//                 console.error(
//                     "Input Duty Calculation reference update failed:",
//                     error
//                 );

//                 frappe.msgprint({
//                     title: __("Reference Update Failed"),
//                     message: __(
//                         "The parent document was saved, but some Input Duty Calculation references could not be updated. Please check the browser console."
//                     ),
//                     indicator: "red"
//                 });

//             }

//         }

//     });

// }


// register_input_duty_reference_sync("Sales Invoice");

// })();









(() => {


frappe.ui.form.on("Purchase Invoice Item", {
    custom_input_duty_calculation(frm, cdt, cdn) {
        open_input_duty_calculation(frm, locals[cdt][cdn]);
    }
});


async function open_input_duty_calculation(frm, row) {
    const num = v => Number.isFinite(Number(v)) ? Number(v) : 0;
    const round = v => Math.round((v + Number.EPSILON) * 100) / 100;
    const fmt = v => new Intl.NumberFormat('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(v);
    const fmtInvoice = v => new Intl.NumberFormat('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 6}).format(v);
    const esc = v => frappe.utils.escape_html(String(v == null ? '' : v));
    const currency = frm.doc.currency || 'INR';
    const exchange = num(frm.doc.conversion_rate) || 1;
    const invoice = Number(frm.doc.base_total);
    if (frm.doc.base_total == null || !Number.isFinite(invoice)) {
        frappe.msgprint(__('Company currency base_total is unavailable. Please calculate the document totals first.'));
        return;
    }
    if (invoice < 0) { frappe.msgprint(__('Negative invoice totals are not supported by this duty calculator.')); return; }
    // Company currency amounts must already be INR. Never convert base_total again.
    if (frm.doc.company_currency && frm.doc.company_currency !== 'INR') { frappe.msgprint(__('This calculator requires an INR company currency.')); return; }
    try {
        if (frm.doc.company) {
            const company = await frappe.db.get_value('Company', frm.doc.company, 'default_currency');
            if (company.message && company.message.default_currency && company.message.default_currency !== 'INR') {
                frappe.msgprint(__('This calculator requires an INR company currency.')); return;
            }
        }
    } catch (e) { console.warn('Could not verify company currency', e); }

    const classify = name => {
        const s = String(name || '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
        if (/\bIGST\b|INTEGRATED.*GST/.test(s)) return 'igst';
        if (/\bSWS\b|SOCIAL WELFARE/.test(s)) return 'sws';
        if (/\bBCD\b|BASIC CUSTOM|CUSTOMS? DUTY/.test(s)) return 'bcd';
        if (/FREIGHT/.test(s)) return 'freight';
        if (/INSURANCE/.test(s)) return 'insurance';
        if (/MISC|LOADING/.test(s) && !/UNLOADING/.test(s)) return /LOADING/.test(s) ? 'loading' : 'misc';
        return 'other';
    };
    let af, of, df, saved, otherField;
    try {
        const res = await frappe.call({
            method: 'input_duty_calculation.duty_api.get_calculation',
            args: {parent_type: frm.doctype, parent_name: frm.doc.name, row_name: row.name}
        });
        const {schema, calculation} = res.message;
        af = schema.additional.item;
        of = schema.other.item;
        df = schema.duty.item;
        otherField = schema.other.table;
        saved = calculation;
        if (saved && frm.is_new() && saved.reference_name === frm.doc.name) {
            frm.__idc_pending_reference_docname = frm.doc.name;
        }
    } catch (e) { console.error(e); frappe.msgprint(__('Unable to load calculation. Verify Other Charges and its Table field on Input Duty Calculation. See browser console for details.')); return; }

    // India Compliance renders the GST breakup as HTML. Read matching HSN rates;
    // if the table is not available use explicit item-level IGST rates, never assume 18%.
    function getGstRates() {
        const rates = new Map();
        const fields = ['custom_gst_breakup_table', 'gst_breakup_table', 'other_charges_calculation'];
        for (const f of fields) {
            const html = frm.doc[f] || (frm.fields_dict[f] && frm.fields_dict[f].$wrapper && frm.fields_dict[f].$wrapper.html());
            if (!html) continue;
            const parsed = new DOMParser().parseFromString(String(html), 'text/html');
            for (const table of parsed.querySelectorAll('table')) {
                const headers = Array.from(table.querySelectorAll('tr')).find(tr => Array.from(tr.cells).some(c => /HSN/i.test(c.textContent)) && Array.from(tr.cells).some(c => /IGST/i.test(c.textContent)));
                if (!headers) continue;
                const cells = Array.from(headers.cells);
                const hi = cells.findIndex(c => /HSN/i.test(c.textContent));
                const ii = cells.findIndex(c => /IGST/i.test(c.textContent));
                for (const tr of table.querySelectorAll('tr')) {
                    if (tr === headers || !tr.cells[hi] || !tr.cells[ii]) continue;
                    const hsn = tr.cells[hi].textContent.trim();
                    const m = tr.cells[ii].textContent.match(/(-?\d+(?:\.\d+)?)\s*%/);
                    if (!hsn || !m) continue;
                    const r = Number(m[1]);
                    if (r < 0 || r > 100) continue;
                    if (rates.has(hsn) && rates.get(hsn) !== r) rates.set(hsn, null);
                    else rates.set(hsn, r);
                }
            }
            if (rates.size) break;
        }
        const rows = (frm.doc.items || []).map(it => {
            const hsn = String(it.gst_hsn_code || it.hsn_code || '').trim();
            let rate = rates.has(hsn) ? rates.get(hsn) : null;
            let source = rates.has(hsn) ? 'GST Breakup' : 'Not available';
            if (rate == null && it.igst_rate !== undefined && it.igst_rate !== null && it.igst_rate !== '') {
                const r = Number(it.igst_rate);
                if (Number.isFinite(r) && r >= 0 && r <= 100) { rate = r; source = 'Item GST details'; }
            }
            return {hsn: hsn || it.item_code || '—', rate, source, weight: Math.max(0, num(it.base_amount))};
        });
        const grouped = new Map();
        for (const r of rows) {
            const key = JSON.stringify([r.hsn,r.rate,r.source]);
            if (!grouped.has(key)) grouped.set(key,{...r}); else grouped.get(key).weight += r.weight;
        }
        return [...grouped.values()];
    }
    const gstRows = getGstRates();
    // A complete positive GST breakup keeps the original automatic calculation.
    // Missing/incomplete rates or an all-zero breakup allow a manual document rate.
    const gstWeight = gstRows.reduce((sum, r) => sum + r.weight, 0);
    const automaticGstComplete = gstRows.length > 0 &&
        !(gstRows.length > 1 && gstWeight <= 0) &&
        gstRows.every(r => Number.isFinite(r.rate) && r.rate >= 0 && r.rate <= 100);
    const manualIgst = !automaticGstComplete || !gstRows.some(r => r.rate > 0);
    const savedIgstRate = saved && saved.igst_percentage != null && saved.igst_percentage !== ''
        ? Number(saved.igst_percentage) : null;
    const initialManualIgst = Number.isFinite(savedIgstRate) && savedIgstRate >= 0 && savedIgstRate <= 100
        ? String(savedIgstRate) : (automaticGstComplete ? '0' : '');
    const additional = [], other = [], duty = [];
    let ready = false, totals, busy = false, pendingLinks = 0;
    const dialog = new frappe.ui.Dialog({title:__('Input Duty Calculation'), size:'extra-large', fields:[{fieldtype:'HTML',fieldname:'duty_html'}],primary_action_label:__('Save Calculation'), primary_action:save});
    const $w = dialog.fields_dict.duty_html.$wrapper;
    // Compact layout: one invoice row and a left-aligned Add Item button below each table.
    const section = (id, title, footer = '') => `<section class="idc-panel">
        <div class="idc-section"><h5>${title}</h5></div>
        <div class="idc-scroll"><table class="idc-grid">
            <thead><tr><th>Item</th><th>Percentage (%)</th><th>Amount</th><th></th></tr></thead>
            <tbody data-rows="${id}"></tbody>
        </table></div>
        <div class="idc-actions"><button type="button" class="btn btn-default btn-sm idc-add" data-add="${id}">+ Add Item</button></div>
        ${id !== 'other' ? '' : `<div class="idc-subtotal"><span>${title} Total</span><strong data-out="${id}_total">—</strong></div>`}
        ${footer}
    </section>`;
    $w.html(`<style>
    .idc-shell{font-size:13px;color:var(--text-color);display:grid;gap:10px}
    .idc-shell h5{font-size:14px;margin:0;font-weight:600}
    .idc-panel{border:1px solid var(--border-color);border-radius:7px;background:var(--card-bg,var(--fg-color));overflow:visible;min-width:0}
    .idc-section{padding:11px 12px}
    .idc-grid{width:100%;border-collapse:collapse;table-layout:fixed;font-size:12px}
    .idc-grid th{background:var(--subtle-fg);color:var(--text-muted);font-weight:600;text-align:left}
    .idc-grid td,.idc-grid th{padding:7px 9px;border-top:1px solid var(--border-color);vertical-align:middle}
    .idc-grid th:nth-child(1){width:45%}
    .idc-grid th:nth-child(2){width:23%;text-align:center}
    .idc-grid th:nth-child(3){width:25%;text-align:right}
    .idc-grid th:last-child{width:7%;padding:4px}
    .idc-grid .form-control{height:32px;min-height:32px;font-size:12px;margin:0;border-radius:5px;width:100%}
    .idc-grid input[type=number]{text-align:right;font-variant-numeric:tabular-nums}
    .idc-grid .frappe-control,.idc-grid .form-group{margin:0!important;padding:0!important}
    .idc-grid .control-label,.idc-grid .help-box{display:none}
    .idc-grid td:last-child{text-align:center}
    .idc-remove{padding:4px 7px;color:var(--text-muted)}
    .idc-actions{display:flex;justify-content:flex-start;padding:8px 10px;border-top:1px solid var(--border-color)}
    .idc-actions .idc-add{font-size:12px;font-weight:500}
    .idc-subtotal{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 12px;background:var(--subtle-fg);border-top:1px solid var(--border-color);border-radius:0 0 6px 6px}
    .idc-details{width:100%;border-collapse:collapse}
    .idc-details td{padding:9px 12px;border-top:1px solid var(--border-color)}
    .idc-details tr:first-child td{border-top:0}
    .idc-invoice-summary tr:first-child td{border-top:1px solid var(--border-color)}
    .idc-details th{padding:9px 12px;text-align:center;background:var(--subtle-fg);font-weight:600;font-size:12px;color:var(--text-color)}
    .idc-invoice td:first-child,.idc-invoice th:first-child{width:40%}
    .idc-invoice td:last-child,.idc-invoice th:last-child{width:60%}
    .idc-invoice .form-control{margin:0;text-align:right;font-variant-numeric:tabular-nums}
    .idc-revised td{background:var(--subtle-fg);font-weight:700}
    .idc-igst-input-wrap{display:flex;align-items:center;gap:7px}
    .idc-igst-input-wrap .form-control{width:100px;max-width:100%;height:30px;margin:0;text-align:right;font-variant-numeric:tabular-nums}
    .idc-details td:last-child{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}
    .idc-details tr:first-child td:first-child{border-top-left-radius:6px}
    .idc-details tr:first-child td:last-child{border-top-right-radius:6px}
    .idc-details tr:last-child td:first-child{border-bottom-left-radius:6px}
    .idc-details tr:last-child td:last-child{border-bottom-right-radius:6px}
    .idc-emphasis{background:var(--subtle-fg);font-weight:600}
    .idc-warning{color:var(--text-color);border-left:3px solid #d69e2e;padding:7px 10px;background:var(--subtle-fg);border-radius:4px;font-size:12px}
    .idc-final{padding:13px 12px;background:#166534;color:#fff;border:1px solid #166534;border-radius:7px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:600}
    .idc-final strong{font-size:18px;font-variant-numeric:tabular-nums}
    .idc-link{min-width:0}.idc-shell button{white-space:nowrap}.idc-scroll{overflow:visible}
    .idc-shell [hidden]{display:none!important}.idc-shell [data-warning]:empty{display:none}
    @media(max-width:650px){.idc-grid td,.idc-grid th{padding:5px 4px}.idc-grid .form-control{padding:3px;font-size:11px}.idc-grid th:nth-child(1){width:42%}.idc-grid th:nth-child(3){width:26%}.idc-grid th:last-child{width:9%}.idc-section{padding:9px}.idc-final strong{font-size:16px}}
    </style><div class="idc-shell">
    <section class="idc-panel"><table class="idc-details idc-invoice"><thead><tr><th>Particulars</th><th>Amount</th></tr></thead><tbody><tr><td>Invoice Value</td><td><input type="text" class="form-control" aria-label="Invoice Value in INR" value="${esc(fmtInvoice(invoice))}" readonly></td></tr></tbody></table></section>
    ${section('additional','Additional Items', `<table class="idc-details idc-invoice-summary"><tr class="idc-emphasis"><td>Total Invoice Value</td><td data-out="invoice_total">—</td></tr><tr><td>Exchange Rate</td><td>${esc(exchange.toLocaleString('en-IN',{maximumFractionDigits:8}))}</td></tr><tr><td>Currency</td><td>${esc(currency)}</td></tr></table>`)}
    ${section('other','Other Charges')}
    <section class="idc-panel"><table class="idc-details"><tr class="idc-emphasis"><td>Assessable Value</td><td data-out="assessable">—</td></tr></table></section>
    ${section('duty','Duty Calculation')}
    <section class="idc-panel"><table class="idc-details">
        <tr><td>Base Total Invoice Value (INR)</td><td data-out="summary_base">—</td></tr>
        <tr><td>Total Duty Item Amount</td><td data-out="summary_duty">—</td></tr>
        <tr class="idc-revised"><td>Revised Assessable Value (INR)</td><td data-out="summary_revised">—</td></tr>
    </table></section>
    <section class="idc-panel" data-igst-summary hidden><table class="idc-details"><tr><td>
        <span data-igst-auto ${manualIgst ? 'hidden' : ''}>IGST <span data-igst-rate></span></span>
        <div class="idc-igst-input-wrap" data-igst-manual ${manualIgst ? '' : 'hidden'}>
            <label for="idc-manual-igst" style="margin:0;font-weight:500">IGST (%)</label>
            <input id="idc-manual-igst" data-manual-igst type="number" min="0" max="100" step="any" class="form-control" placeholder="Enter %" value="${esc(initialManualIgst)}" title="Manual IGST percentage on the full Revised Assessable Value">
        </div>
    </td><td data-out="igst">—</td></tr></table></section>
    <div data-warning></div><div class="idc-final"><span>Total Duty Payable</span><strong data-out="total_duty">—</strong></div></div>`);
    const out = (key,v) => $w.find(`[data-out="${key}"]`).text(['summary_base','summary_duty','summary_revised'].includes(key)?fmt(v):'₹ '+fmt(v));
    const codeOf = e => e.control.get_value() || '';
    const kindOf = e => classify(codeOf(e)+' '+(e.itemName || '')+' '+(e.legacyKind || ''));
    const active = e => !!(codeOf(e) || e.p.val() !== '' || e.a.val() !== '');
    async function addRow(group, existing = {}, field = group === 'additional' ? af : group === 'other' ? of : df) {
        const list = group === 'additional' ? additional : group === 'other' ? other : duty;
        const $tr = $('<tr><td class="idc-link"></td><td><input aria-label="Percentage" type="number" min="0" step="any" class="form-control idc-p"></td><td><input aria-label="Amount INR" type="number" step="any" class="form-control idc-a"></td><td><button type="button" class="btn btn-default btn-xs idc-remove" aria-label="Remove item">×</button></td></tr>');
        $w.find(`[data-rows="${group}"]`).append($tr);
        const e = {tr:$tr,p:$tr.find('.idc-p'),a:$tr.find('.idc-a'),mode:existing.last_edited || (num(existing.percentage) !== 0 ? 'percentage':'amount'),legacyKind:existing.legacyKind || '',itemName:''};
        const refreshItem = async () => {
            const code = codeOf(e); const ticket = (e.ticket || 0)+1; e.ticket=ticket; e.itemName='';
            if (code) {
                pendingLinks++;
                try { const r = await frappe.db.get_value('Item',code,'item_name'); if (e.ticket === ticket) { e.itemName=(r.message || {}).item_name || ''; e.legacyKind=''; } } catch(err) { console.warn(err); }
                finally { pendingLinks--; }
            }
            calculate();
        };
        e.control = frappe.ui.form.make_control({df:{fieldtype:'Link',fieldname:group === 'other' ? 'item' : field,options:'Item',placeholder:__('Select Item'),get_query:()=>({filters:{is_stock_item:0,disabled:0}}),onchange:refreshItem},parent:$tr.find('.idc-link'),render_input:true});
        e.control.refresh(); list.push(e);
        if (existing.percentage != null && existing.percentage !== '') e.p.val(existing.percentage);
        if (existing.amount != null && existing.amount !== '') e.a.val(existing.amount);
        e.p.on('input',()=>{e.mode='percentage';calculate();}); e.a.on('input',()=>{e.mode='amount';e.p.val('');calculate();});
        $tr.find('.idc-remove').on('click',()=>{list.splice(list.indexOf(e),1);$tr.remove();calculate();});
        const code=existing[field] || existing.item_code || existing.item || '';
        if (code) { await e.control.set_value(code); await refreshItem(); }
        calculate();
    }
    function calcRow(e,base,label) {
        if (!active(e)) return 0;
        let a=num(e.a.val());
        if(e.mode==='percentage') { a=base*num(e.p.val())/100;e.a.val(round(a).toFixed(2)); }
        e.calculatedAmount=a;
        return a;
    }
    function calculate() {
        if (!ready) return;
        let misc=0,loading=0,adjustmentExtra=0,freight=0,insurance=0,extra=0,bcd=0,sws=0,otherDuty=0;
        for(const e of additional) {
            const k=kindOf(e), a=calcRow(e,invoice,'Invoice Value'); if(k==='misc') misc+=a; else if(k==='loading') loading+=a; else adjustmentExtra+=a;
        }
        const invoiceTotal=invoice+misc+loading+adjustmentExtra;
        for(const e of other) {
            const k=kindOf(e),a=calcRow(e,invoiceTotal,'Total Invoice Value'); if(k==='freight') freight+=a; else if(k==='insurance') insurance+=a; else extra+=a;
        }
        const assessable=invoiceTotal+freight+insurance+extra;
        for(const e of duty.filter(e=>kindOf(e)!=='sws')) {const k=kindOf(e),a=calcRow(e,assessable,'Assessable Value'); if(k==='bcd') bcd+=a; else otherDuty+=a;}
        for(const e of duty.filter(e=>kindOf(e)==='sws')) sws+=calcRow(e,bcd,'Customs Duty (BCD)');
        const dutyBefore=bcd+sws+otherDuty, igstBase=assessable+dutyBefore;
        const weight=gstRows.reduce((s,r)=>s+r.weight,0);
        let igst=0, weightedTax=0, allocated=0, missing=!gstRows.length || (gstRows.length>1 && weight<=0);
        gstRows.forEach((r,i)=>{
            const base=i===gstRows.length-1?igstBase-allocated:(weight>0?igstBase*r.weight/weight:0);allocated+=base;
            const a=r.rate==null?null:round(base*r.rate/100); if(a==null)missing=true;else {igst+=a;weightedTax+=base*r.rate/100;}
        });
        let igstRate=igstBase?weightedTax/igstBase*100:(weight>0?gstRows.reduce((s,r)=>s+r.weight*(r.rate||0),0)/weight:(gstRows[0]?.rate||0));
        if (manualIgst) {
            const input = $w.find('[data-manual-igst]');
            const raw = String(input.val() ?? '').trim();
            const rate = Number(raw);
            missing = !raw || !Number.isFinite(rate) || rate < 0 || rate > 100 || input[0].validity.badInput;
            igstRate = missing ? 0 : rate;
            // Manual rate replaces the incomplete/zero automatic result, not adds to it.
            igst = missing ? 0 : round(igstBase * igstRate / 100);
        }
        const distinctRates=new Set(gstRows.map(r=>r.rate));
        $w.find('[data-igst-summary]').prop('hidden',false);
        $w.find('[data-igst-rate]').text(missing?'':`(${new Intl.NumberFormat('en-IN',{maximumFractionDigits:4}).format(igstRate)}%${distinctRates.size>1?' effective':''})`);
        $w.find('[data-warning]').html(missing?'<div class="idc-warning">Enter an IGST percentage from 0 to 100.</div>':'');
        Object.entries({additional_total:misc+loading+adjustmentExtra,invoice_total:invoiceTotal,other_total:freight+insurance+extra,assessable,duty_total:dutyBefore,summary_base:assessable,summary_duty:dutyBefore,summary_revised:igstBase,igst_base:igstBase,igst,total_duty:dutyBefore+igst}).forEach(([k,v])=>out(k,v));
        if(missing){$w.find('[data-out="igst"],[data-out="total_duty"]').text('Pending');}
        totals={misc,loading,adjustmentExtra,freight,insurance,extra,bcd,sws,otherDuty,invoiceTotal,assessable,igstBase,igst,igstRate,dutyBefore,totalDuty:round(dutyBefore+igst),missing};
    }
    function percent(list,kind) { return list.filter(e=>kindOf(e)===kind).reduce((s,e)=>s+(e.mode==='percentage'?num(e.p.val()):0),0); }
    function children(list,field) { return list.filter(active).map(e=>({[field]:codeOf(e),percentage:e.mode==='percentage'?num(e.p.val()):0,amount:round(e.calculatedAmount == null ? num(e.a.val()) : e.calculatedAmount)})); }
    async function save() {
        if(!ready || busy || pendingLinks) { frappe.msgprint(__('Please allow the item details to finish loading.'));return; }
        calculate();
        if(totals.missing) {frappe.msgprint(__('Enter a valid IGST percentage from 0 to 100 before saving.'));return;}
        if([...additional,...other,...duty].some(e=>active(e)&&!codeOf(e))) {frappe.msgprint(__('Select an Item for each populated row.'));return;}
        // Respect the user's chosen table, regardless of Item name. IGST alone
        // cannot be entered as a manual charge because it is calculated separately.
        if([...additional,...other,...duty].some(e=>active(e)&&kindOf(e)==='igst')) {frappe.msgprint(__('Remove the manually entered IGST item. IGST is calculated automatically.'));return;}
        if([...additional,...other,...duty].some(e=>num(e.p.val())<0||num(e.p.val())>100||num(e.a.val())<0)){frappe.msgprint(__('Use non-negative amounts and percentages from 0 to 100.'));return;}
        const t=totals;
        const values={doctype:'Input Duty Calculation',item_code:row.item_code,reference_doctype:frm.doctype,reference_name:frm.doc.name,reference_item_row:row.name,currency,exchange_rate:exchange,invoice_value:invoice,misc_charges:t.misc,loading_charges:t.loading,total_invoice_value:t.invoiceTotal,freight:t.freight,insurance_percentage:percent(other,'insurance'),insurance_amount:t.insurance,assessable_value:t.assessable,custom_duty_percentage:percent(duty,'bcd'),custom_duty_amount:t.bcd,sws_percentage:percent(duty,'sws'),sws_amount:t.sws,igst_percentage:manualIgst?t.igstRate:round(t.igstRate),igst_amount:t.igst,total_duty:t.totalDuty,additional_items:children(additional,af),[otherField]:children(other,of),duty_items:children(duty,df)};
        busy=true;dialog.get_primary_btn().prop('disabled',true);
        try {const r=await frappe.call({method:'input_duty_calculation.duty_api.save_calculation',args:{values:values},freeze:true,freeze_message:__('Saving Input Duty Calculation...')});if(r.message){saved=r.message;
            if (frm.is_new() && saved.reference_name === frm.doc.name) {
                frm.__idc_pending_reference_docname = frm.doc.name;
            }
            frappe.show_alert({message:__('Input Duty Calculation Saved Successfully'),indicator:'green'});dialog.hide();}}
        catch(e){console.error(e);frappe.msgprint(__('Unable to save Input Duty Calculation. Check permissions and child table configuration.'));}
        finally{busy=false;dialog.get_primary_btn().prop('disabled',false);}
    }
    dialog.show();dialog.$wrapper.find('.modal-dialog').css({width:'860px',maxWidth:'96%',margin:'24px auto'});dialog.$wrapper.find('.modal-body').css({maxHeight:'75vh',overflowY:'auto'});dialog.get_primary_btn().prop('disabled',true);
    $w.on('click','[data-add]',async function(){await addRow($(this).attr('data-add'));});
    $w.on('input change','[data-manual-igst]',calculate);
    try {
        // Old versions saved additional amounts in transaction currency, not INR.
        // Detect the original item-based record; do not silently convert ambiguous records.
        const legacy = saved && currency !== 'INR' && Math.abs(num(saved.invoice_value)-num(row.amount))<0.02 && Math.abs(num(saved.invoice_value)-invoice)>0.02;
        // Preserve table membership across save/reopen. Old foreign-currency
        // additional charges still receive the legacy conversion when identifiable.
        for(const x of (saved && saved.additional_items || [])) {
            await addRow('additional',{...x,amount:legacy?round(num(x.amount)*(num(saved.exchange_rate)||exchange)):x.amount},af);
        }
        for(const x of (saved && saved[otherField] || [])) await addRow('other',x,of);
        for(const x of (saved && saved.duty_items || [])) {
            const code=x[df]||x.item_code||x.item||''; let name='';
            if(code){try{name=((await frappe.db.get_value('Item',code,'item_name')).message||{}).item_name||'';}catch(e){console.warn(e);}}
            if(classify(code+' '+name)==='igst') continue;
            await addRow('duty',x,df);
        }
        if(saved && !(saved.additional_items||[]).length && !(saved[otherField]||[]).length && !(saved.duty_items||[]).length){
            for(const [group,kind,p,a] of [['additional','misc',0,saved.misc_charges],['additional','loading',0,saved.loading_charges],['other','freight',0,saved.freight],['other','insurance',saved.insurance_percentage,saved.insurance_amount],['duty','bcd',saved.custom_duty_percentage,saved.custom_duty_amount],['duty','sws',saved.sws_percentage,saved.sws_amount]]) if(num(p)||num(a)) await addRow(group,{legacyKind:kind==='bcd'?'BCD':kind,percentage:p,amount:legacy&&['misc','loading'].includes(kind)?round(num(a)*(num(saved.exchange_rate)||exchange)):a});
        }
        if(!additional.length) await addRow('additional');if(!other.length) await addRow('other');if(!duty.length) await addRow('duty');
        ready=true;calculate();dialog.get_primary_btn().prop('disabled',false);
    }catch(e){console.error(e);frappe.msgprint(__('Unable to restore calculation rows. Saving has been disabled to protect existing data.'));}
}


// ==================================================
// INPUT DUTY CALCULATION: TEMPORARY REFERENCE SYNC
// ==================================================

function register_input_duty_reference_sync(parent_doctype) {

    frappe.ui.form.on(parent_doctype, {

        // Capture temporary document and Item row names
        before_save(frm) {

            // The calculator is optional. Do not access its DocType for an unused PO.
            delete frm.__idc_reference_snapshot;
            if (!frm.is_new() || frm.__idc_pending_reference_docname !== frm.doc.name) {
                return;
            }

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

            if (!snapshot || !snapshot.old_docname ||
                frm.__idc_pending_reference_docname !== snapshot.old_docname) {
                return;
            }

            // No need to update an already-saved document
            if (snapshot.old_docname === frm.doc.name) {
                return;
            }

            try {

                await frappe.call({
                    method: 'input_duty_calculation.duty_api.sync_references',
                    args: {
                        parent_type: parent_doctype,
                        old_docname: snapshot.old_docname,
                        new_docname: frm.doc.name,
                        rows: snapshot.rows
                    }
                });

                console.log(
                    "Input Duty Calculation references updated:",
                    parent_doctype,
                    frm.doc.name
                );

                delete frm.__idc_reference_snapshot;
                delete frm.__idc_pending_reference_docname;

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


register_input_duty_reference_sync("Purchase Invoice");

})();

