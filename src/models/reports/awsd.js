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
  reportDate: { type: Date },
  dateOfInspection: { type: Date },
  project: { type: String },
  jobDescription: { type: String },
  drawingNo: { type: String },
  calibrationBlock: { type: String },
  qtyOfJts: { type: String },
  flawDetectorSrNo: { type: String },
  weldingProcess: { type: String },
  machineCalibration: { type: String },
  surfaceCondition: { type: String },
  poNo: { type: String },
  couplant: { type: String },
  stageOfInspection: { type: String },
  material: { type: String },
  qapNo: { type: String },
  accStandard: { type: String },

  // Probe Details
  probe: { type: String },
  probeAngle: { type: String },
  frequency: { type: String },
  range: { type: String },
  scanningSensitivity: { type: String },
  referenceDb: { type: String },
  scanningDb: { type: String },


  observations: [{
    serialNo: { type: String },
    jointDetails: { type: String },
    drawingNoPartNo: { type: String },
    jobThickness: { type: String },
    partNo: { type: String },
    transducerAngle: { type: String },
    jointNo: { type: String },
    decibels: {
      indicationLevelA: { type: String },
      referenceLevelB: { type: String },
      attenuationFactorC: { type: String },
      indicationRatingD: { type: String }
    },
    discontinuity: {
      length: { type: String },
      angularDistance: { type: String },
      depthFromASurface: { type: String },
      distanceX: { type: String },
      distanceY: { type: String }
    },
    discontinuityEvaluation: { type: String },
    remarks: { type: String }
  }],
  certification: { type: mongoose.Schema.Types.Mixed },

  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

awsdSchema.index({ isDeleted: 1, customerId: 1, createdAt: -1 });

const AWSDReport = mongoose.model("AWSDReport", awsdSchema);
export default AWSDReport;
