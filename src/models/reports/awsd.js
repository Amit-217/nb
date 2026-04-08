import mongoose from "mongoose";

const awsdSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true,
  },
  reportType: { type: String, default: "AWSD" },
  reportNo: { type: String, required: true },
  status: { type: String, enum: ["draft", "final"], default: "draft" },
  project: { type: String },
  weldIdentification: { type: String },
  materialThickness: { type: String },
  weldJointAWS: { type: String },
  weldingProcess: { type: String },
  qualityRequirementsSection: { type: String },
  evaluation: { type: String },
  observations: { type: mongoose.Schema.Types.Mixed },
  certification: { type: mongoose.Schema.Types.Mixed },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

const AWSDReport = mongoose.model("AWSDReport", awsdSchema);
export default AWSDReport;
