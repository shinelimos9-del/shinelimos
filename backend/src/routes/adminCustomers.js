const express=require('express');
const mongoose=require('mongoose');
const Customer=require('../models/customerModel');
const Booking=require('../models/bookingModel');
const userAuth=require('../../middleware/user_auth');
const {requireSuperAdmin,SAFE_FIELDS,serialize,filterFor,sortRows,toCsv}=require('../services/adminCustomers');
const router=express.Router();
router.use(userAuth,requireSuperAdmin);
async function listCustomers(query){const customers=await Customer.find(filterFor(query)).select(SAFE_FIELDS).lean();const ids=customers.map(c=>c._id);const counts=ids.length?await Booking.aggregate([{$match:{customer_id:{$in:ids}}},{$group:{_id:'$customer_id',trips:{$sum:1}}}]):[];const byId=new Map(counts.map(r=>[String(r._id),r.trips]));return sortRows(customers.map(c=>serialize(c,byId.get(String(c._id))||0)),query);}
router.get('/',async(req,res)=>{try{const rows=await listCustomers(req.query);const limit=Math.min(100,Math.max(1,parseInt(req.query.limit,10)||25));const page=Math.max(1,parseInt(req.query.page,10)||1);res.json({success:true,total:rows.length,page,limit,customers:rows.slice((page-1)*limit,page*limit)});}catch(e){console.error('admin customers list',e);res.status(500).json({success:false,message:'Failed to load customers.'});}});
router.get('/export.csv',async(req,res)=>{try{const rows=await listCustomers(req.query);res.setHeader('Content-Type','text/csv; charset=utf-8');res.setHeader('Content-Disposition','attachment; filename="customers.csv"');res.send(toCsv(rows));}catch(e){console.error('admin customers export',e);res.status(500).json({success:false,message:'Failed to export customers.'});}});
router.get('/:id',async(req,res)=>{try{if(!mongoose.isValidObjectId(req.params.id))return res.status(404).json({success:false,message:'Customer not found.'});const c=await Customer.findById(req.params.id).select(SAFE_FIELDS).lean();if(!c)return res.status(404).json({success:false,message:'Customer not found.'});const trips=await Booking.countDocuments({customer_id:c._id});res.json({success:true,customer:serialize(c,trips,true)});}catch(e){console.error('admin customer detail',e);res.status(500).json({success:false,message:'Failed to load customer.'});}});
module.exports=router;
