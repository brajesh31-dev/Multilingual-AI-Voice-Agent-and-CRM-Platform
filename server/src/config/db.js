import mongoose from "mongoose";
let pending=null;

/** Phase 7 connects only to an explicitly selected, disposable loopback test database. */
export async function connectDB({uri=process.env.MONGODB_URI,mode="offline"}={}){
  if(!uri)return null;
  if(mode!=="database-test"||uri!=="mongodb://127.0.0.1:27017/voxnexus_test")
    throw new Error("Only the disposable loopback database-test configuration is supported");
  if(mongoose.connection.readyState===1){
    if(mongoose.connection.name!=="voxnexus_test"||mongoose.connection.host!=="127.0.0.1")
      throw new Error("Unexpected database connection");
    return mongoose.connection;
  }
  if(pending)return pending;
  mongoose.set("strictQuery",true);
  mongoose.set("bufferCommands",false);
  pending=mongoose.connect(uri,{serverSelectionTimeoutMS:3000,connectTimeoutMS:3000,
    socketTimeoutMS:5000,maxPoolSize:5,autoIndex:false,autoCreate:false})
    .then(m=>m.connection).finally(()=>{pending=null;});
  return pending;
}
export async function disconnectDB(){
  if(pending)await pending.catch(()=>{});
  await mongoose.disconnect();
}
