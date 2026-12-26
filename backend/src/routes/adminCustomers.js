const express=require('express');
const mongoose=require('mongoose');
const Customer=require('../models/customerModel');
const Booking=require('../models/bookingModel');
const userAuth=require('../../middleware/user_auth');
const router=express.Router();
// Existing admin accounts predate roles and are the superadmins. Once an account
// carries an explicit role, only SUPERADMIN may use these routes.
// SUPERADMIN_EMAILS (comma-separated), when set, further restricts access.
function requireSuperAdmin(req,res,next){const role=(req.user&&req.user.role)||'SUPERADMIN';if(role!=='SUPERADMIN')return res.status(403).json({success:false,message:'SUPERADMIN access required.'});const allow=String(process.env.SUPERADMIN_EMAILS||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);if(allow.length&&!allow.includes(String(req.user.email||'').toLowerCase()))return res.status(403).json({success:false,message:'SUPERADMIN access required.'});return next();}
router.use(userAuth,requireSuperAdmin);
// Whitelist serializer: secret fields (passwordHash, verification/reset token
// hashes, sessions, push subscriptions) are never selected or returned.
const SAFE_FIELDS='name email phone company accountType role emailVerifiedAt favorites passengers eaEmails createdAt updatedAt';
function serialize(c,trips=0,detail=false){const out={id:String(c._id),name:c.name||'',email:c.email||'',phone:c.phone||'',company:c.company||'',accountType:c.accountType||'personal',role:c.role||'owner',emailVerified:Boolean(c.emailVerifiedAt),emailVerifiedAt:c.emailVerifiedAt||null,createdAt:c.createdAt||null,trips,favoritesCount:(c.favorites||[]).length,passengersCount:(c.passengers||[]).length};if(detail){out.favorites=(c.favorites||[]).map(f=>({id:f.id||'',label:f.label||'',address:f.address||''}));out.passengers=(c.passengers||[]).map(p=>({id:p.id||'',name:p.name||'',email:p.email||'',phone:p.phone||''}));out.eaEmails=c.eaEmails||[];out.updatedAt=c.updatedAt||null;}return out;}
const escapeRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function filterFor(query){const q=String(query.search||'').trim().slice(0,200);const filter={};const or=[];if(q){const rx=new RegExp(escapeRe(q),'i');or.push({name:rx},{email:rx},{phone:rx},{company:rx});}if(['personal','corporate'].includes(query.accountType))filter.accountType=query.accountType;if(query.verified==='true')filter.emailVerifiedAt={$ne:null};if(query.verified==='false'){if(or.length)filter.$and=[{$or:or},{emailVerifiedAt:null}];else filter.emailVerifiedAt=null;}else if(or.length)filter.$or=or;return filter;}
const SORTS={name:'name',email:'email',phone:'phone',company:'company',accountType:'accountType',verified:'emailVerified',createdAt:'createdAt',trips:'trips'};
async function listCustomers(query){const customers=await Customer.find(filterFor(query)).select(SAFE_FIELDS).lean();const ids=customers.map(c=>c._id);const counts=ids.length?await Booking.aggregate([{$match:{customer_id:{$in:ids}}},{$group:{_id:'$customer_id',trips:{$sum:1}}}]):[];const byId=new Map(counts.map(r=>[String(r._id),r.trips]));const rows=customers.map(c=>serialize(c,byId.get(String(c._id))||0));const key=SORTS[query.sort]||'createdAt';const dir=query.dir==='asc'?1:-1;rows.sort((a,b)=>{const av=a[key],bv=b[key];if(typeof av==='number'&&typeof bv==='number')return(av-bv)*dir;if(typeof av==='boolean')return((av?1:0)-(bv?1:0))*dir;return String(av||'').localeCompare(String(bv||''))*dir;});return rows;}
router.get('/',async(req,res)=>{try{const rows=await listCustomers(req.query);const limit=Math.min(100,Math.max(1,parseInt(req.query.limit,10)||25));const page=Math.max(1,parseInt(req.query.page,10)||1);res.json({success:true,total:rows.length,page,limit,customers:rows.slice((page-1)*limit,page*limit)});}catch(e){console.error('admin customers list',e);res.status(500).json({success:false,message:'Failed to load customers.'});}});
function csvCell(v){let s=v==null?'':String(v);if(/^[=+\-@\t\r]/.test(s))s=`'${s}`;return `"${s.replace(/"/g,'""')}"`;}
router.get('/export.csv',async(req,res)=>{try{const rows=await listCustomers(req.query);const head=['Name','Email','Phone','Company','Type','Verified','Created','Trips'];const lines=[head.join(',')].concat(rows.map(r=>[r.name,r.email,r.phone,r.company,r.accountType,r.emailVerified?'yes':'no',r.createdAt?new Date(r.createdAt).toISOString():'',r.trips].map(csvCell).join(',')));res.setHeader('Content-Type','text/csv; charset=utf-8');res.setHeader('Content-Disposition','attachment; filename="customers.csv"');res.send(lines.join('\r\n'));}catch(e){console.error('admin customers export',e);res.status(500).json({success:false,message:'Failed to export customers.'});}});
router.get('/:id',async(req,res)=>{try{if(!mongoose.isValidObjectId(req.params.id))return res.status(404).json({success:false,message:'Customer not found.'});const c=await Customer.findById(req.params.id).select(SAFE_FIELDS).lean();if(!c)return res.status(404).json({success:false,message:'Customer not found.'});const trips=await Booking.countDocuments({customer_id:c._id});res.json({success:true,customer:serialize(c,trips,true)});}catch(e){console.error('admin customer detail',e);res.status(500).json({success:false,message:'Failed to load customer.'});}});
module.exports=router;
module.exports.requireSuperAdmin=requireSuperAdmin;
module.exports.serialize=serialize;
module.exports.csvCell=csvCell;
module.exports.filterFor=filterFor;
