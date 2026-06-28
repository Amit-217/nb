import mongoose from "mongoose";

const observationSchema = new mongoose.Schema({
  srNo: { type: Number },
  itemName: { type: String },
  measuredThickness: { type: String },
  evaluation: { type: String },
}, { _id: false });

const searchUnitSchema = new mongoose.Schema({
  searchUnit: { type: String },
  model: { type: String },
  angle: { type: String },
  srNo: { type: String },
  crystalSize: { type: String },
  waveMode: { type: String },
  frequency: { type: String },
}, { _id: false });

const techniqueSchema = new mongoose.Schema({
  searchUnit: { type: String },
  angle: { type: String },
  srNo: { type: String },
  crystalSize: { type: String },
  waveMode: { type: String },
  frequency: { type: String },
}, { _id: false });

const utgSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true,
  },
  reportType: { type: String, default: "UTG" },
  reportNo: { type: String, required: true },
  status: { type: String, enum: ["draft", "final"], default: "draft" },

  jobDetails: {
    customer: { type: String },
    client: { type: String },
    reportDate: { type: Date },
    project: { type: String },
    inspectionDate: { type: Date },
    inspectionEndDate: { type: Date },
    referenceStd: { type: String },
    inspectionTime: { type: String },
    acceptanceCriteria: { type: String },
    material: { type: String },
    stageOfInspection: { type: String },
    surfaceCondition: { type: String },
    extentOfExamination: { type: String },
    surfaceTemperature: { type: String },
  },

  equipmentDetails: {
    equipmentType: { type: String },
    srNo: { type: String },
    make: { type: String },
    calibrationDue: { type: Date },
    couplant: { type: String },
    basicCalibrationBlock: { type: String },
  },

  searchUnitDetails: { type: [searchUnitSchema], default: [] },

  techniqueDetails: {
    utMethod: { type: String },
    techniques: { type: [techniqueSchema], default: [] },
  },

  observations: { type: [observationSchema], default: [] },

  finalSection: {
    examinedBy: { type: String },
    inspector: {
      type: [{
        name: { type: String },
        qualification: { type: String },
        designation: { type: String },
        signature: { type: String },
        idNo: { type: String },
        date: { type: Date },
      }],
      default: [],
    },
    customer: {
      name: { type: String },
      designation: { type: String },
      signature: { type: String },
      idNo: { type: String },
      date: { type: Date },
    },
    clientOrTPI: {
      name: { type: String },
      designation: { type: String },
      signature: { type: String },
      idNo: { type: String },
      date: { type: Date },
    },
  },

  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

utgSchema.index({ isDeleted: 1, customerId: 1, createdAt: -1 });

export default mongoose.model("UltrasonicThicknessGaugingReport", utgSchema);
