(()=>{
const style=document.createElement('style');
style.textContent=`
.product-review-link{display:flex;align-items:center;gap:6px;margin:9px 0 2px;padding:0;border:0;background:transparent;color:#704321;font:inherit;font-size:11px;font-weight:700;line-height:1.5;text-align:left;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.product-review-link:hover{color:#a3542f}
.product-review-modal{position:fixed;inset:0;z-index:100;display:none;place-items:center;overflow-y:auto;padding:20px;background:rgba(38,23,14,.68)}
.product-review-modal.open{display:grid}
.product-review-dialog{position:relative;width:min(920px,100%);max-height:min(90vh,900px);overflow:auto;border:1px solid #ead8c3;border-radius:20px;background:#fffaf3;color:#382619;box-shadow:0 24px 80px #1f120d55}
.product-review-close{position:absolute;z-index:2;top:12px;right:14px;width:38px;height:38px;border:1px solid #e8d8c6;border-radius:50%;background:#fffaf3;color:#583b24;font-size:24px;line-height:1;cursor:pointer}
.product-review-content{display:grid;grid-template-columns:minmax(230px,.85fr) minmax(0,1.15fr);gap:26px;padding:30px}
.product-review-summary{padding:18px;border:1px solid #eee1d1;border-radius:15px;background:#fff}
.product-review-image{display:grid;place-items:center;min-height:280px;margin-bottom:16px;border-radius:12px;background:linear-gradient(145deg,#f7ebdc,#ead3b5)}
.product-review-image img{width:100%;height:280px;object-fit:contain;padding:12px;mix-blend-mode:multiply}
.product-review-sku{color:#92755a;font-size:10px;letter-spacing:1.2px}
.product-review-name{margin:4px 0;color:#482b1a;font-size:22px;line-height:1.4}
.product-review-price{color:#8e4d2d;font-size:20px;font-weight:850}
.product-review-stock{margin:6px 0 14px;color:#527452;font-size:11px}
.product-review-add{width:100%;border:0;border-radius:10px;background:#58351f;color:#fff7ec;padding:12px;font-weight:750;cursor:pointer}
.product-review-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:4px 0 15px;border-bottom:1px solid #eaded1}
.product-review-heading h3{margin:0;color:#482b1a;font-size:19px}
.product-review-empty{padding:20px 10px;color:#796958;text-align:center;font-size:12px}
.product-review-rating{white-space:nowrap;color:#a86019;letter-spacing:1px}
.product-review-item{padding:13px 0;border-bottom:1px solid #eee4d9}
.product-review-item:last-child{border-bottom:0}
.product-review-meta{display:flex;align-items:center;justify-content:space-between;gap:12px;color:#644b36;font-size:11px}
.product-review-comment{margin:6px 0 0;color:#624d3a;font-size:12px;line-height:1.65;overflow-wrap:anywhere}
.product-review-count{color:#80634b;font-size:11px}
.order-review-product{margin-top:12px;padding:12px;border:1px solid #eaded1;border-radius:10px;background:#fffdf9}
.order-review-product h4{margin:0 0 7px;color:#583019;font-size:12px}
.shared-review-stars{display:flex;gap:6px;margin:6px 0 10px}
.shared-review-stars button{border:1px solid #e1c9a9;border-radius:8px;background:#fff;color:#aa9a89;padding:5px 9px;font-size:22px;line-height:1;cursor:pointer}
.shared-review-stars button.selected{color:#b46c20;background:#fff7e9}
.shared-review-comment{width:100%;min-height:70px;padding:9px;border:1px solid #dfd1c3;border-radius:8px;font:inherit;font-size:12px;resize:vertical}
.shared-review-submit,.shared-review-edit{margin-top:8px;border:1px solid #d6bd9d;border-radius:8px;background:#704321;color:#fff7ec;padding:8px 11px;font-size:11px;font-weight:700;cursor:pointer}
.shared-review-edit{background:#fff;color:#603719}
.shared-review-status{min-height:18px;margin:6px 0 0;color:#9d3e30;font-size:11px}
.shared-review-saved{color:#65421f;font-size:12px;line-height:1.6;overflow-wrap:anywhere}
.shared-review-note{margin-top:7px;color:#80634b;font-size:10px}
@media(max-width:680px){.product-review-modal{padding:10px}.product-review-dialog{max-height:94vh;border-radius:15px}.product-review-content{grid-template-columns:1fr;gap:17px;padding:18px}.product-review-image{min-height:190px}.product-review-image img{height:190px}.product-review-name{font-size:19px}}
@media(prefers-reduced-motion:reduce){.product-review-link{transition:none}}
`;
document.head.append(style);

const modal=document.createElement('div');
modal.className='product-review-modal';
modal.id='productReviewModal';
modal.setAttribute('aria-hidden','true');
modal.innerHTML='<section class="product-review-dialog" role="dialog" aria-modal="true" aria-labelledby="productReviewName" tabindex="-1"><button class="product-review-close" type="button" aria-label="ปิดรายละเอียดสินค้า">×</button><div class="product-review-content"></div></section>';
document.body.append(modal);
const dialog=modal.querySelector('.product-review-dialog');
let activeProductId=null,lastFocused=null,productReviewRequest=0;
function renderModal(product){
 const card=document.querySelector('[data-add-cart="'+CSS.escape(String(product.id))+'"]')?.closest('.product');
 const image=card?.querySelector('.product-photo')?.getAttribute('src')||'';
 const stock=Math.max(0,Number(product.available??0));
 modal.querySelector('.product-review-content').innerHTML=
  '<div class="product-review-summary"><div class="product-review-image"><img src="'+image+'" alt="'+escapeHtml(product.name)+'"></div><div class="product-review-sku">'+escapeHtml(product.sku||'KRUN THUA')+'</div><h2 class="product-review-name" id="productReviewName">'+escapeHtml(product.name)+'</h2><p>'+escapeHtml(product.description||product.unit||'สินค้า Krun Thua Shop')+'</p><div class="product-review-price">'+formatMoney(product.demo_price)+' <span style="font-size:11px;font-weight:500">/ '+escapeHtml(product.unit||'ชิ้น')+'</span></div><div class="product-review-stock">'+(stock?'พร้อมจำหน่าย · '+stock+' ชิ้น':'สินค้าหมด')+'</div><button class="product-review-add" type="button" data-review-add '+(!stock?'disabled':'')+'>＋ เพิ่มลงตะกร้า</button></div>'+
  '<div class="product-review-section"><div class="product-review-heading"><h3>รีวิวผู้ซื้อที่ยืนยันแล้ว</h3><span class="product-review-count" data-review-count></span></div><div class="product-review-list" data-product-review-list><div class="product-review-empty">กำลังโหลดรีวิว…</div></div></div>';
}
function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
function formatMoney(value){return new Intl.NumberFormat('th-TH',{style:'currency',currency:'THB'}).format(Number(value||0))}
let sharedOrderReviewsRequest=null,sharedReviewLoadError='',sharedOrderReviewsUserId=null,sharedOrderReviewsLoaded=false;
async function loadSharedOrderReviews(force=false){
 if(!member){orderReviews={};sharedOrderReviewsUserId=null;sharedOrderReviewsLoaded=false;return}
 if(!force&&sharedOrderReviewsLoaded&&sharedOrderReviewsUserId===member.id)return;
 if(sharedOrderReviewsRequest)return sharedOrderReviewsRequest;
 sharedReviewLoadError='';
 const userId=member.id;
 sharedOrderReviewsRequest=(async()=>{
  const {data,error}=await sb.from('product_reviews').select('order_id,product_id,rating,comment').eq('user_id',userId);
  if(error)throw error;
  const rows={};
  for(const review of data||[])rows[review.order_id+':'+review.product_id]=review;
  if(member?.id!==userId)return;
  orderReviews=rows;
  sharedOrderReviewsUserId=userId;sharedOrderReviewsLoaded=true;
 })();
 try{await sharedOrderReviewsRequest}catch(error){orderReviews={};sharedOrderReviewsLoaded=false;sharedReviewLoadError=error.message||'เกิดข้อผิดพลาด';console.error('Unable to load your product reviews',error)}finally{sharedOrderReviewsRequest=null}
}
loadOrderReviews=loadSharedOrderReviews;
function orderReviewProductId(line){
 if(line.product_id)return String(line.product_id);
 const product=products.find(item=>line.sku&&String(item.sku)===String(line.sku));
 return product?String(product.id):'';
}
renderOrderReview=function(order){
 if(!(order.delivered_at||order.status==='completed'))return '';
 const uniqueLines=new Map();
 for(const line of order.lines||[]){const productId=orderReviewProductId(line);if(productId&&!uniqueLines.has(productId))uniqueLines.set(productId,line)}
 if(!uniqueLines.size)return '<div class="order-review"><h3>รีวิวสินค้า</h3><div class="review-note">ยังโหลดรหัสสินค้าในรายการนี้ไม่ได้ จึงยังส่งรีวิวไม่ได้</div></div>';
 return '<div class="order-review"><h3>รีวิวสินค้าในคำสั่งซื้อนี้</h3>'+[...uniqueLines].map(([productId,line])=>{
  const key=order.id+':'+productId,review=orderReviews[key],editing=editingReviewOrderId===key,name=line.product_name||line.sku||'สินค้า';
  if(review&&!editing)return '<section class="order-review-product"><h4>'+esc(name)+'</h4><div class="shared-review-saved"><strong>'+('★'.repeat(Number(review.rating)||0))+'<span style="color:#d8c8b3">'+('★'.repeat(5-(Number(review.rating)||0)))+'</span></strong><br>'+(review.comment?esc(review.comment):'ไม่ได้เขียนความคิดเห็น')+'</div><button type="button" class="shared-review-edit" data-shared-review-edit="'+esc(key)+'">แก้ไขรีวิว</button><div class="shared-review-note">เผยแพร่ในหน้าสินค้าแล้ว</div></section>';
  const rating=Number(review?.rating)||0;
  return '<form class="order-review-product" data-shared-review-form data-order-id="'+esc(order.id)+'" data-product-id="'+esc(productId)+'"><h4>'+esc(name)+'</h4><div class="shared-review-stars" role="radiogroup" aria-label="ให้คะแนน '+esc(name)+'">'+[1,2,3,4,5].map(value=>'<button type="button" role="radio" aria-label="'+value+' ดาว" aria-checked="'+(rating===value)+'" class="'+(value<=rating?'selected':'')+'" data-shared-review-rating="'+value+'">★</button>').join('')+'</div><input type="hidden" name="rating" value="'+rating+'"><textarea class="shared-review-comment" name="comment" maxlength="500" placeholder="เขียนรีวิวสินค้า (ไม่บังคับ)">'+esc(review?.comment||'')+'</textarea><button class="shared-review-submit" type="submit">'+(review?'บันทึกการแก้ไข':'ส่งรีวิว')+'</button><p class="shared-review-status" aria-live="polite"></p><div class="shared-review-note">ส่งได้หลังจัดส่งสำเร็จ และรีวิวจะเผยแพร่ให้ผู้เข้าชมหน้าสินค้าเห็น</div></form>';
 }).join('')+'</div>';
};
const originalRefreshMember=refreshMember;
refreshMember=async function(...args){
 await originalRefreshMember.apply(this,args);
 if(member){await loadSharedOrderReviews();if(customerOrders.length)renderOrders(customerOrders);if(sharedReviewLoadError){const box=document.getElementById('ordersList');if(box)box.insertAdjacentHTML('afterbegin','<div class="error-state">โหลดรีวิวของคุณไม่สำเร็จ: '+escapeHtml(sharedReviewLoadError)+'</div>')}}
};
async function loadProductReviews(productId){
 const request=++productReviewRequest,list=modal.querySelector('[data-product-review-list]'),count=modal.querySelector('[data-review-count]');
 list.innerHTML='<div class="product-review-empty">กำลังโหลดรีวิว…</div>';count.textContent='';
 try{
  const {data,error,count:total}=await sb.from('public_product_reviews').select('rating,comment,created_at',{count:'exact'}).eq('product_id',productId).order('created_at',{ascending:false}).limit(100);
  if(error)throw error;
  if(request!==productReviewRequest||String(activeProductId)!==String(productId))return;
  const reviews=data||[];
  count.textContent=(total??reviews.length)+' รายการ';
  list.innerHTML=reviews.map(review=>'<article class="product-review-item"><div class="product-review-meta"><strong>ผู้ซื้อที่ยืนยันแล้ว</strong><span class="product-review-rating" aria-label="'+Number(review.rating)+' จาก 5 ดาว">'+('★'.repeat(Number(review.rating)))+'<span style="color:#ded2c3">'+('★'.repeat(5-Number(review.rating)))+'</span></span></div>'+(review.comment?'<p class="product-review-comment">'+escapeHtml(review.comment)+'</p>':'')+'<small style="color:#927c66">'+(review.created_at?new Date(review.created_at).toLocaleDateString('th-TH'):'')+'</small></article>').join('')||'<div class="product-review-empty">ยังไม่มีรีวิวที่บันทึกในระบบสำหรับสินค้านี้</div>';
  if(reviews.length<Number(total||0))list.insertAdjacentHTML('beforeend','<div class="product-review-count">แสดงรีวิวล่าสุด '+reviews.length+' จาก '+Number(total)+' รายการ</div>');
 }catch(error){
  if(request!==productReviewRequest)return;
  list.innerHTML='<div class="product-review-empty">โหลดรีวิวไม่สำเร็จ: '+escapeHtml(error.message||'เกิดข้อผิดพลาด')+'</div>';
  console.error('Unable to load public product reviews',error);
 }
}
function open(product){
 activeProductId=product.id;lastFocused=document.activeElement;renderModal(product);
 modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';dialog.focus();
 void loadProductReviews(product.id);
}
window.addEventListener('product-reviews:updated',event=>{
 if(modal.classList.contains('open')&&String(activeProductId)===String(event.detail?.productId))void loadProductReviews(activeProductId);
});
document.getElementById('ordersList')?.addEventListener('click',event=>{
 const ratingButton=event.target.closest('[data-shared-review-rating]'),editButton=event.target.closest('[data-shared-review-edit]');
 if(ratingButton){
  const form=ratingButton.closest('[data-shared-review-form]'),rating=Number(ratingButton.dataset.sharedReviewRating);
  form.querySelector('[name="rating"]').value=String(rating);
  form.querySelectorAll('[data-shared-review-rating]').forEach(button=>{const value=Number(button.dataset.sharedReviewRating);button.classList.toggle('selected',value<=rating);button.setAttribute('aria-checked',String(value===rating))});
 }else if(editButton){editingReviewOrderId=editButton.dataset.sharedReviewEdit;renderOrders(customerOrders)}
});
document.getElementById('ordersList')?.addEventListener('submit',async event=>{
 const form=event.target.closest('[data-shared-review-form]');if(!form)return;
 event.preventDefault();
 const submit=form.querySelector('[type="submit"]'),status=form.querySelector('.shared-review-status'),orderId=form.dataset.orderId,productId=form.dataset.productId,order=customerOrders.find(item=>String(item.id)===String(orderId)),rating=Number(form.querySelector('[name="rating"]').value);
 if(!member){status.textContent='กรุณาเข้าสู่ระบบก่อนส่งรีวิว';return}
 if(!order||!(order.delivered_at||order.status==='completed')){status.textContent='รีวิวได้หลังจากจัดส่งสำเร็จเท่านั้น';return}
 if(!Number.isInteger(rating)||rating<1||rating>5){status.textContent='กรุณาเลือกคะแนน 1–5 ดาว';return}
 submit.disabled=true;status.textContent='กำลังบันทึกรีวิว…';
 try{
  const {error}=await sb.rpc('submit_product_review',{p_order_id:orderId,p_product_id:productId,p_rating:rating,p_comment:form.querySelector('[name="comment"]').value.trim()||null});
  if(error)throw error;
  editingReviewOrderId=null;await loadSharedOrderReviews(true);renderOrders(customerOrders);
  window.dispatchEvent(new CustomEvent('product-reviews:updated',{detail:{productId}}));
 }catch(error){status.textContent='ส่งรีวิวไม่สำเร็จ: '+escapeHtml(error.message||'เกิดข้อผิดพลาด');console.error('Unable to submit product review',error);submit.disabled=false}
});
function close(){
 modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.style.overflow='';
 if(lastFocused?.isConnected)lastFocused.focus();
}
function attachCardTriggers(){
 const box=document.getElementById('products');if(!box)return;
 box.querySelectorAll('.product').forEach(card=>{
  if(card.querySelector('[data-product-details]'))return;
  const productId=card.querySelector('[data-add-cart]')?.dataset.addCart;
  const product=products.find(item=>String(item.id)===String(productId));
  if(!product)return;
  const link=document.createElement('button');
  link.type='button';link.className='product-review-link';link.dataset.productDetails=String(product.id);
  link.textContent='ดูรายละเอียดสินค้าและรีวิว';
  const info=card.querySelector('.product-info'),addCart=info?.querySelector('[data-add-cart]');
  if(info&&addCart)info.insertBefore(link,addCart);
  const title=card.querySelector('h3');
  if(title){title.tabIndex=0;title.setAttribute('role','button');title.setAttribute('aria-label','ดูรายละเอียดและรีวิว '+product.name)}
 });
}
const originalRender=window.render;
if(typeof originalRender==='function'){
 window.render=function(...args){const result=originalRender.apply(this,args);attachCardTriggers();return result}
}
const productList=document.getElementById('products');
if(productList)new MutationObserver(attachCardTriggers).observe(productList,{childList:true});
document.getElementById('products')?.addEventListener('click',event=>{
 const trigger=event.target.closest('[data-product-details]');
 const card=event.target.closest('.product');
 const productId=trigger?.dataset.productDetails||card?.querySelector('[data-add-cart]')?.dataset.addCart;
 if(!productId||(event.target.closest('button,input,select,a')&&!trigger))return;
 if(!trigger&&!event.target.closest('.product-art,h3,.description,.sku,.price,.stock-status'))return;
 const product=products.find(item=>String(item.id)===String(productId));
 if(product){event.preventDefault();open(product)}
});
document.getElementById('products')?.addEventListener('keydown',event=>{
 if((event.key!=='Enter'&&event.key!==' ')||!event.target.matches('.product-art,.product h3'))return;
 const productId=event.target.closest('.product')?.querySelector('[data-add-cart]')?.dataset.addCart;
 const product=products.find(item=>String(item.id)===String(productId));
 if(product){event.preventDefault();open(product)}
});
modal.addEventListener('click',event=>{
 if(event.target===modal||event.target.closest('.product-review-close')){close();return}
 if(event.target.closest('[data-review-add]')){
  const product=products.find(item=>String(item.id)===String(activeProductId));if(!product||Number(product.available||0)<1)return;
  const current=Number(cart.get(product.id)||0);if(current>=Number(product.available)){setPose('point','จำนวนนี้เกินสต็อกหรือใส่ครบแล้ว',4000);return}
  cart.set(product.id,current+1);render();close();openCartDrawer('cart');
 }
});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&modal.classList.contains('open'))close()});
})();
