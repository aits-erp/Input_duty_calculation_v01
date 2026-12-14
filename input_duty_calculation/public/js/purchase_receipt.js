// (() => {


// frappe.ui.form.on("Purchase Receipt Item", {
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
//     // A complete positive GST breakup keeps the original automatic calculation.
//     // Missing/incomplete rates or an all-zero breakup allow a manual document rate.
//     const gstWeight = gstRows.reduce((sum, r) => sum + r.weight, 0);
//     const automaticGstComplete = gstRows.length > 0 &&
//         !(gstRows.length > 1 && gstWeight <= 0) &&
//         gstRows.every(r => Number.isFinite(r.rate) && r.rate >= 0 && r.rate <= 100);
//     const manualIgst = !automaticGstComplete || !gstRows.some(r => r.rate > 0);
//     const savedIgstRate = saved && saved.igst_percentage != null && saved.igst_percentage !== ''
//         ? Number(saved.igst_percentage) : null;
//     const initialManualIgst = Number.isFinite(savedIgstRate) && savedIgstRate >= 0 && savedIgstRate <= 100
//         ? String(savedIgstRate) : (automaticGstComplete ? '0' : '');
//     const additional = [], other = [], duty = [];
//     let ready = false, totals, busy = false, pendingLinks = 0;
//     const dialog = new frappe.ui.Dialog({title:__('Input Duty Calculation'), size:'extra-large', fields:[{fieldtype:'HTML',fieldname:'duty_html'}],primary_action_label:__('Save Calculation'), primary_action:save});
//     const $w = dialog.fields_dict.duty_html.$wrapper;
//     // Compact layout: one invoice row and a left-aligned Add Item button below each table.
//     const section = (id, title, footer = '') => `<section class="idc-panel">
//         <div class="idc-section"><h5>${title}</h5></div>
//         <div class="idc-scroll"><table class="idc-grid">
//             <thead><tr><th>Item</th><th>Percentage (%)</th><th>Amount</th><th></th></tr></thead>
//             <tbody data-rows="${id}"></tbody>
//         </table></div>
//         <div class="idc-actions"><button type="button" class="btn btn-default btn-sm idc-add" data-add="${id}">+ Add Item</button></div>
//         ${id !== 'other' ? '' : `<div class="idc-subtotal"><span>${title} Total</span><strong data-out="${id}_total">—</strong></div>`}
//         ${footer}
//     </section>`;
//     $w.html(`<style>
//     .idc-shell{font-size:13px;color:var(--text-color);display:grid;gap:10px}
//     .idc-shell h5{font-size:14px;margin:0;font-weight:600}
//     .idc-panel{border:1px solid var(--border-color);border-radius:7px;background:var(--card-bg,var(--fg-color));overflow:visible;min-width:0}
//     .idc-section{padding:11px 12px}
//     .idc-grid{width:100%;border-collapse:collapse;table-layout:fixed;font-size:12px}
//     .idc-grid th{background:var(--subtle-fg);color:var(--text-muted);font-weight:600;text-align:left}
//     .idc-grid td,.idc-grid th{padding:7px 9px;border-top:1px solid var(--border-color);vertical-align:middle}
//     .idc-grid th:nth-child(1){width:45%}
//     .idc-grid th:nth-child(2){width:23%;text-align:center}
//     .idc-grid th:nth-child(3){width:25%;text-align:right}
//     .idc-grid th:last-child{width:7%;padding:4px}
//     .idc-grid .form-control{height:32px;min-height:32px;font-size:12px;margin:0;border-radius:5px;width:100%}
//     .idc-grid input[type=number]{text-align:right;font-variant-numeric:tabular-nums}
//     .idc-grid .frappe-control,.idc-grid .form-group{margin:0!important;padding:0!important}
//     .idc-grid .control-label,.idc-grid .help-box{display:none}
//     .idc-grid td:last-child{text-align:center}
//     .idc-remove{padding:4px 7px;color:var(--text-muted)}
//     .idc-actions{display:flex;justify-content:flex-start;padding:8px 10px;border-top:1px solid var(--border-color)}
//     .idc-actions .idc-add{font-size:12px;font-weight:500}
//     .idc-subtotal{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 12px;background:var(--subtle-fg);border-top:1px solid var(--border-color);border-radius:0 0 6px 6px}
//     .idc-details{width:100%;border-collapse:collapse}
//     .idc-details td{padding:9px 12px;border-top:1px solid var(--border-color)}
//     .idc-details tr:first-child td{border-top:0}
//     .idc-invoice-summary tr:first-child td{border-top:1px solid var(--border-color)}
//     .idc-details th{padding:9px 12px;text-align:center;background:var(--subtle-fg);font-weight:600;font-size:12px;color:var(--text-color)}
//     .idc-invoice td:first-child,.idc-invoice th:first-child{width:40%}
//     .idc-invoice td:last-child,.idc-invoice th:last-child{width:60%}
//     .idc-invoice .form-control{margin:0;text-align:right;font-variant-numeric:tabular-nums}
//     .idc-revised td{background:var(--subtle-fg);font-weight:700}
//     .idc-igst-input-wrap{display:flex;align-items:center;gap:7px}
//     .idc-igst-input-wrap .form-control{width:100px;max-width:100%;height:30px;margin:0;text-align:right;font-variant-numeric:tabular-nums}
//     .idc-details td:last-child{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}
//     .idc-details tr:first-child td:first-child{border-top-left-radius:6px}
//     .idc-details tr:first-child td:last-child{border-top-right-radius:6px}
//     .idc-details tr:last-child td:first-child{border-bottom-left-radius:6px}
//     .idc-details tr:last-child td:last-child{border-bottom-right-radius:6px}
//     .idc-emphasis{background:var(--subtle-fg);font-weight:600}
//     .idc-warning{color:var(--text-color);border-left:3px solid #d69e2e;padding:7px 10px;background:var(--subtle-fg);border-radius:4px;font-size:12px}
//     .idc-final{padding:13px 12px;background:#166534;color:#fff;border:1px solid #166534;border-radius:7px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:600}
//     .idc-final strong{font-size:18px;font-variant-numeric:tabular-nums}
//     .idc-link{min-width:0}.idc-shell button{white-space:nowrap}.idc-scroll{overflow:visible}
//     .idc-shell [hidden]{display:none!important}.idc-shell [data-warning]:empty{display:none}
//     @media(max-width:650px){.idc-grid td,.idc-grid th{padding:5px 4px}.idc-grid .form-control{padding:3px;font-size:11px}.idc-grid th:nth-child(1){width:42%}.idc-grid th:nth-child(3){width:26%}.idc-grid th:last-child{width:9%}.idc-section{padding:9px}.idc-final strong{font-size:16px}}
//     </style><div class="idc-shell">
//     <section class="idc-panel"><table class="idc-details idc-invoice"><thead><tr><th>Particulars</th><th>Amount</th></tr></thead><tbody><tr><td>Invoice Value</td><td><input type="text" class="form-control" aria-label="Invoice Value in INR" value="${esc(fmtInvoice(invoice))}" readonly></td></tr></tbody></table></section>
//     ${section('additional','Additional Items', `<table class="idc-details idc-invoice-summary"><tr class="idc-emphasis"><td>Total Invoice Value</td><td data-out="invoice_total">—</td></tr><tr><td>Exchange Rate</td><td>${esc(exchange.toLocaleString('en-IN',{maximumFractionDigits:8}))}</td></tr><tr><td>Currency</td><td>${esc(currency)}</td></tr></table>`)}
//     ${section('other','Other Charges')}
//     <section class="idc-panel"><table class="idc-details"><tr class="idc-emphasis"><td>Assessable Value</td><td data-out="assessable">—</td></tr></table></section>
//     ${section('duty','Duty Calculation')}
//     <section class="idc-panel"><table class="idc-details">
//         <tr><td>Base Total Invoice Value (INR)</td><td data-out="summary_base">—</td></tr>
//         <tr><td>Total Duty Item Amount</td><td data-out="summary_duty">—</td></tr>
//         <tr class="idc-revised"><td>Revised Assessable Value (INR)</td><td data-out="summary_revised">—</td></tr>
//     </table></section>
//     <section class="idc-panel" data-igst-summary hidden><table class="idc-details"><tr><td>
//         <span data-igst-auto ${manualIgst ? 'hidden' : ''}>IGST <span data-igst-rate></span></span>
//         <div class="idc-igst-input-wrap" data-igst-manual ${manualIgst ? '' : 'hidden'}>
//             <label for="idc-manual-igst" style="margin:0;font-weight:500">IGST (%)</label>
//             <input id="idc-manual-igst" data-manual-igst type="number" min="0" max="100" step="any" class="form-control" placeholder="Enter %" value="${esc(initialManualIgst)}" title="Manual IGST percentage on the full Revised Assessable Value">
//         </div>
//     </td><td data-out="igst">—</td></tr></table></section>
//     <div data-warning></div><div class="idc-final"><span>Total Duty Payable</span><strong data-out="total_duty">—</strong></div></div>`);
//     const out = (key,v) => $w.find(`[data-out="${key}"]`).text(['summary_base','summary_duty','summary_revised'].includes(key)?fmt(v):'₹ '+fmt(v));
//     const codeOf = e => e.control.get_value() || '';
//     const kindOf = e => classify(codeOf(e)+' '+(e.itemName || '')+' '+(e.legacyKind || ''));
//     const active = e => !!(codeOf(e) || e.p.val() !== '' || e.a.val() !== '');
//     async function addRow(group, existing = {}, field = group === 'additional' ? af : group === 'other' ? of : df) {
//         const list = group === 'additional' ? additional : group === 'other' ? other : duty;
//         const $tr = $('<tr><td class="idc-link"></td><td><input aria-label="Percentage" type="number" min="0" step="any" class="form-control idc-p"></td><td><input aria-label="Amount INR" type="number" step="any" class="form-control idc-a"></td><td><button type="button" class="btn btn-default btn-xs idc-remove" aria-label="Remove item">×</button></td></tr>');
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
//         let igstRate=igstBase?weightedTax/igstBase*100:(weight>0?gstRows.reduce((s,r)=>s+r.weight*(r.rate||0),0)/weight:(gstRows[0]?.rate||0));
//         if (manualIgst) {
//             const input = $w.find('[data-manual-igst]');
//             const raw = String(input.val() ?? '').trim();
//             const rate = Number(raw);
//             missing = !raw || !Number.isFinite(rate) || rate < 0 || rate > 100 || input[0].validity.badInput;
//             igstRate = missing ? 0 : rate;
//             // Manual rate replaces the incomplete/zero automatic result, not adds to it.
//             igst = missing ? 0 : round(igstBase * igstRate / 100);
//         }
//         const distinctRates=new Set(gstRows.map(r=>r.rate));
//         $w.find('[data-igst-summary]').prop('hidden',false);
//         $w.find('[data-igst-rate]').text(missing?'':`(${new Intl.NumberFormat('en-IN',{maximumFractionDigits:4}).format(igstRate)}%${distinctRates.size>1?' effective':''})`);
//         $w.find('[data-warning]').html(missing?'<div class="idc-warning">Enter an IGST percentage from 0 to 100.</div>':'');
//         Object.entries({additional_total:misc+loading+adjustmentExtra,invoice_total:invoiceTotal,other_total:freight+insurance+extra,assessable,duty_total:dutyBefore,summary_base:assessable,summary_duty:dutyBefore,summary_revised:igstBase,igst_base:igstBase,igst,total_duty:dutyBefore+igst}).forEach(([k,v])=>out(k,v));
//         if(missing){$w.find('[data-out="igst"],[data-out="total_duty"]').text('Pending');}
//         totals={misc,loading,adjustmentExtra,freight,insurance,extra,bcd,sws,otherDuty,invoiceTotal,assessable,igstBase,igst,igstRate,dutyBefore,totalDuty:round(dutyBefore+igst),missing};
//     }
//     function percent(list,kind) { return list.filter(e=>kindOf(e)===kind).reduce((s,e)=>s+(e.mode==='percentage'?num(e.p.val()):0),0); }
//     function children(list,field) { return list.filter(active).map(e=>({[field]:codeOf(e),percentage:e.mode==='percentage'?num(e.p.val()):0,amount:round(e.calculatedAmount == null ? num(e.a.val()) : e.calculatedAmount)})); }
//     async function save() {
//         if(!ready || busy || pendingLinks) { frappe.msgprint(__('Please allow the item details to finish loading.'));return; }
//         calculate();
//         if(totals.missing) {frappe.msgprint(__('Enter a valid IGST percentage from 0 to 100 before saving.'));return;}
//         if([...additional,...other,...duty].some(e=>active(e)&&!codeOf(e))) {frappe.msgprint(__('Select an Item for each populated row.'));return;}
//         // Respect the user's chosen table, regardless of Item name. IGST alone
//         // cannot be entered as a manual charge because it is calculated separately.
//         if([...additional,...other,...duty].some(e=>active(e)&&kindOf(e)==='igst')) {frappe.msgprint(__('Remove the manually entered IGST item. IGST is calculated automatically.'));return;}
//         if([...additional,...other,...duty].some(e=>num(e.p.val())<0||num(e.p.val())>100||num(e.a.val())<0)){frappe.msgprint(__('Use non-negative amounts and percentages from 0 to 100.'));return;}
//         const t=totals;
//         const values={doctype:'Input Duty Calculation',item_code:row.item_code,reference_doctype:frm.doctype,reference_name:frm.doc.name,reference_item_row:row.name,currency,exchange_rate:exchange,invoice_value:invoice,misc_charges:t.misc,loading_charges:t.loading,total_invoice_value:t.invoiceTotal,freight:t.freight,insurance_percentage:percent(other,'insurance'),insurance_amount:t.insurance,assessable_value:t.assessable,custom_duty_percentage:percent(duty,'bcd'),custom_duty_amount:t.bcd,sws_percentage:percent(duty,'sws'),sws_amount:t.sws,igst_percentage:manualIgst?t.igstRate:round(t.igstRate),igst_amount:t.igst,total_duty:t.totalDuty,additional_items:children(additional,af),[otherField]:children(other,of),duty_items:children(duty,df)};
//         busy=true;dialog.get_primary_btn().prop('disabled',true);
//         try {const r=await frappe.call({method:saved?'frappe.client.save':'frappe.client.insert',args:{doc:saved?{...saved,...values}:values},freeze:true,freeze_message:__('Saving Input Duty Calculation...')});if(r.message){saved=r.message;frappe.show_alert({message:__('Input Duty Calculation Saved Successfully'),indicator:'green'});dialog.hide();}}
//         catch(e){console.error(e);frappe.msgprint(__('Unable to save Input Duty Calculation. Check permissions and child table configuration.'));}
//         finally{busy=false;dialog.get_primary_btn().prop('disabled',false);}
//     }
//     dialog.show();dialog.$wrapper.find('.modal-dialog').css({width:'860px',maxWidth:'96%',margin:'24px auto'});dialog.$wrapper.find('.modal-body').css({maxHeight:'75vh',overflowY:'auto'});dialog.get_primary_btn().prop('disabled',true);
//     $w.on('click','[data-add]',async function(){await addRow($(this).attr('data-add'));});
//     $w.on('input change','[data-manual-igst]',calculate);
//     try {
//         // Old versions saved additional amounts in transaction currency, not INR.
//         // Detect the original item-based record; do not silently convert ambiguous records.
//         const legacy = saved && currency !== 'INR' && Math.abs(num(saved.invoice_value)-num(row.amount))<0.02 && Math.abs(num(saved.invoice_value)-invoice)>0.02;
//         // Preserve table membership across save/reopen. Old foreign-currency
//         // additional charges still receive the legacy conversion when identifiable.
//         for(const x of (saved && saved.additional_items || [])) {
//             await addRow('additional',{...x,amount:legacy?round(num(x.amount)*(num(saved.exchange_rate)||exchange)):x.amount},af);
//         }
//         for(const x of (saved && saved[otherField] || [])) await addRow('other',x,of);
//         for(const x of (saved && saved.duty_items || [])) {
//             const code=x[df]||x.item_code||x.item||''; let name='';
//             if(code){try{name=((await frappe.db.get_value('Item',code,'item_name')).message||{}).item_name||'';}catch(e){console.warn(e);}}
//             if(classify(code+' '+name)==='igst') continue;
//             await addRow('duty',x,df);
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


// register_input_duty_reference_sync("Purchase Receipt");

// })();








(() => {


frappe.ui.form.on("Purchase Receipt Item", {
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


register_input_duty_reference_sync("Purchase Receipt");

})();
