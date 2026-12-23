const crypto=require("crypto");
function hashPassword(pw){const salt=crypto.randomBytes(16).toString("hex");const hash=crypto.scryptSync(String(pw),salt,64).toString("hex");return "scrypt:"+salt+":"+hash;}
function verifyPassword(pw,stored){try{const p=String(stored||"").split(":");if(p.length!==3||p[0]!=="scrypt")return false;const hash=crypto.scryptSync(String(pw),p[1],64);const exp=Buffer.from(p[2],"hex");return hash.length===exp.length&&crypto.timingSafeEqual(hash,exp);}catch{return false;}}
function newToken(){return crypto.randomBytes(32).toString("hex");}
function hashToken(t){return crypto.createHash("sha256").update(String(t)).digest("hex");}
function canAccessBooking(customer,booking){if(!customer||!booking)return false;if(booking.customer_id&&String(booking.customer_id)===String(customer._id||customer.id))return true;if(!customer.emailVerifiedAt)return false;const email=String(booking.contact_details?.email||"").toLowerCase();return !!email&&email===String(customer.email||"").toLowerCase();}
function tripQuery(customer){const or=[{customer_id:customer._id}];if(customer.emailVerifiedAt)or.push({"contact_details.email":new RegExp("^"+String(customer.email).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"$","i")});return {$or:or};}
module.exports={hashPassword,verifyPassword,newToken,hashToken,canAccessBooking,tripQuery};
