import mongoose from "mongoose";
import { occupiedMinutes } from "../services/reservationRules.js";

const key={type:String,required:true,match:/^[a-z][a-z0-9_-]{0,63}$/};
const BookingSchema=new mongoose.Schema({
  callId:{type:String,maxlength:128,index:true},
  leadId:{type:mongoose.Schema.Types.ObjectId,ref:"Lead"},
  agentKey:key, serviceKey:key,
  language:{type:String,enum:["en","hi","mr"],default:"en"},
  name:{type:String,maxlength:160}, company:{type:String,maxlength:160},
  email:{type:String,maxlength:254}, phone:{type:String,maxlength:40},
  serviceName:{type:String,required:true,maxlength:160},
  startDateTime:{type:String,required:true,index:true},
  endDateTime:{type:String,required:true},
  timeZone:{type:String,required:true,enum:["Asia/Kolkata"]},
  requestKey:{type:String,required:true,match:/^[A-Za-z0-9_-]{16,128}$/},
  requestHash:{type:String,required:true,match:/^[a-f0-9]{64}$/},
  reservationMinutes:{type:[Number],required:true,validate:{
    validator:function(v){
      try{const expected=occupiedMinutes(this.startDateTime,this.endDateTime);
        return v.length===expected.length&&v.every((n,i)=>n===expected[i]);}
      catch{return false;}
    },message:"Reservation minutes must match the exact UTC interval"
  }},
  revision:{type:Number,required:true,default:0,min:0,validate:Number.isInteger},
  history:{type:[new mongoose.Schema({
    revision:{type:Number,required:true},
    action:{type:String,enum:["rescheduled","cancelled"],required:true},
    startDateTime:{type:String,required:true},endDateTime:{type:String,required:true}
  },{_id:false})],default:[],validate:v=>v.length<=20},
  googleEventId:{type:String,maxlength:256},htmlLink:{type:String,maxlength:2048},
  status:{type:String,enum:["confirmed","cancelled"],required:true,default:"confirmed"}
},{timestamps:true,bufferCommands:false,autoIndex:false,autoCreate:false,
   writeConcern:{w:"majority",j:true}});
BookingSchema.index({agentKey:1,requestKey:1},{unique:true,name:"agent_request_unique"});
BookingSchema.index({agentKey:1,reservationMinutes:1},{unique:true,name:"agent_minute_unique",
  partialFilterExpression:{status:"confirmed"}});
BookingSchema.index({agentKey:1,status:1,startDateTime:1,endDateTime:1},{name:"agent_interval_lookup"});
export const Booking=mongoose.models.Booking||mongoose.model("Booking",BookingSchema);
