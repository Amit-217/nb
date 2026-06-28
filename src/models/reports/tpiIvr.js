import mongoose from "mongoose";

const tpiIvrSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true,
  },
  reportType: { type: String, default: "TPIIVR" },
  irNo: { type: String, required: true },
  status: { type: String, enum: ["draft", "final"], default: "draft" },
  irRev: { type: String },
  dtOfInspection: { type: Date },
  client: { type: String },
  inspectionLocation: { type: String },
  project: { type: String },
  appdQapNo: { type: String },
  clientPoNo: { type: String },
  appdQapDt: { type: Date },
  poAmedNo: { type: String },
  partName: { type: String },
  poDate: { type: Date },
  inspectionStage: { type: String },
  clientDetails: { type: mongoose.Schema.Types.Mixed },
  vendorDetails: { type: mongoose.Schema.Types.Mixed },
  extraVisit: { type: mongoose.Schema.Types.Mixed },
  inspectionItems: { type: mongoose.Schema.Types.Mixed },
  inspectionActivities: { type: String },
  conclusion: { type: String },
  referenceDocuments: { type: mongoose.Schema.Types.Mixed },
  calibrationStatus: { type: mongoose.Schema.Types.Mixed },
  signatures: { type: mongoose.Schema.Types.Mixed },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

tpiIvrSchema.index({ isDeleted: 1, customerId: 1, createdAt: -1 });

const TPIIVRReport = mongoose.model("TPIIVRReport", tpiIvrSchema);
export default TPIIVRReport;
