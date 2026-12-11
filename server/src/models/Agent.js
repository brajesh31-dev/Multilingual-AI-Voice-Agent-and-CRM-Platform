import mongoose from "mongoose";

/**
 * One demo agent. Display fields come from data/agents.js; the assistantId is
 * filled by scripts/provisionAll.js after the Vapi assistant is created.
 * The /api/agents endpoint serves these to the frontend catalog.
 */
const ServiceSchema = new mongoose.Schema(
  {
    key: {type:String,required:true,match:/^[a-z][a-z0-9_-]{0,63}$/},
    name: {type:String,required:true,maxlength:160},
    durationMin: {type:Number,required:true,min:5,max:480,validate:Number.isInteger},
    priceHint: String,
    desc: String,
  },
  { _id: false }
);

const AgentSchema = new mongoose.Schema(
  {
    key: { type: String, required:true, match:/^[a-z][a-z0-9_-]{0,63}$/, unique: true, index: true },
    assistantId: String,
    brand: String,
    industry: String,
    agentName: String,
    color: String,
    emoji: String,
    tagline: String,
    blurb: String,
    services: [ServiceSchema],
    // Business hours used for availability (local TIMEZONE)
    businessHoursStart: { type: Number, default: 10, min:0, max:23, validate:Number.isInteger },
    businessHoursEnd: { type: Number, default: 19, min:1, max:24, validate:Number.isInteger },
  },
  { timestamps: true, bufferCommands:false,autoIndex:false,autoCreate:false }
);

AgentSchema.pre('validate', function(){ if(this.businessHoursEnd<=this.businessHoursStart)this.invalidate('businessHoursEnd','Invalid business hours');const keys=this.services.map(s=>s.key);if(new Set(keys).size!==keys.length)this.invalidate('services','Duplicate service keys'); });

export const Agent = mongoose.models.Agent || mongoose.model("Agent", AgentSchema);
