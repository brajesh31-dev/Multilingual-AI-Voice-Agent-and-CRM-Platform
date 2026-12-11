import mongoose from "mongoose";

/**
 * A Lead = one prospect / one conversation with a demo agent.
 * Created/updated from tool calls and the end-of-call report.
 */
const LeadSchema = new mongoose.Schema(
  {
    callId: { type: String, required:true, maxlength:128, index: true },
    agentKey: { type: String, required:true, match:/^[a-z][a-z0-9_-]{0,63}$/, index: true }, // which demo agent
    language: {type:String,enum:['en','hi','mr']}, // en | hi | mr

    name: {type:String,maxlength:160},
    company: {type:String,maxlength:160},
    email: {type:String,maxlength:254},
    phone: {type:String,maxlength:40},

    // Qualification / interest
    interest: String, // what they want (service / need)
    notes: {type:String,maxlength:2000},

    status: {
      type: String,
      enum: ["new", "qualified", "booked", "not_fit", "callback"],
      default: "new",
    },

    summary: {type:String,maxlength:4000},
    transcript: {type:String,maxlength:20000,select:false},
    recordingUrl: {type:String,maxlength:2048,select:false},
    durationSeconds: {type:Number,min:0,max:86400},
    endedReason: String,
    source: { type: String, default: "web" },
  },
  { timestamps: true, bufferCommands:false,autoIndex:false,autoCreate:false }
);

LeadSchema.index({agentKey:1,callId:1},{unique:true,name:'agent_call_unique'});

export const Lead = mongoose.models.Lead || mongoose.model("Lead", LeadSchema);
