import mongoose from "mongoose";

const calibPointSchema = new mongoose.Schema({
  range: { type: String },
  point1: { type: String },
  point2: { type: String },
  point3: { type: String },
  refDb: { type: String }
}, { _id: false });

const observationSchema = new mongoose.Schema({
  srNo: { type: Number },
  jobDescription: { type: String },
  drawingOrJointNo: { type: String },
  size: { type: String },
  quantity: { type: Number },
  interpretation: { type: String },
  evaluation: { type: String }
}, { _id: false });

const searchUnitSchema = new mongoose.Schema({
  model: { type: String },
  angle: { type: String },
  srNo: { type: String },
  crystalSize: { type: String },
  waveMode: { type: String },
  frequency: { type: String }
}, { _id: false });

const ultrasonicSchema = new mongoose.Schema({

  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true
  },
  reportType: { type: String, default: "UT" },

  reportNo: { type: String, required: true },

  // JOB DETAILS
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
    thickness: { type: String },
    extentOfExamination: { type: String },
    surfaceCondition: { type: String },
    typeOfJoint: { type: String },
    surfaceTemperature: { type: String },
    weldingProcess: { type: String }
  },

  // EQUIPMENT DETAILS
  equipmentDetails: {
    equipmentType: { type: String },
    srNo: { type: String },
    make: { type: String },
    calibrationDue: { type: String },
    couplant: { type: String },
    basicCalibrationBlock: { type: String }
  },

  // SEARCH UNIT DETAILS (MULTIPLE)
  searchUnitDetails: {
    type: [searchUnitSchema],
    default: []
  },

  // TECHNIQUE DETAILS
  techniqueDetails: {
    utMethod: { type: String },
    referenceCalibrationBlock: { type: String },
    utCalibrationMethod: { type: String },
    scanningDb: { type: String },
    scanningSensitivity: { type: String }
  },

  // ANGLE PROBE CALIBRATION (per-angle)
  angleProbeCalibration: {
    deg0: calibPointSchema,
    deg45: calibPointSchema,
    deg60: calibPointSchema,
    deg70: calibPointSchema
  },

  // OBSERVATIONS
  observations: {
    type: [observationSchema],
    default: []
  },

  // FINAL SECTION
  finalSection: {
    examinedBy: { type: String },
    customer: {
      name: { type: String },
      designation: { type: String },
      signature: { type: String },
      idNo: { type: String },
      date: { type: Date }
    },
    clientOrTPI: {
      name: { type: String },
      designation: { type: String },
      signature: { type: String },
      idNo: { type: String },
      date: { type: Date }
    },
    inspector: {
      type: [
        {
          name: { type: String },
          qualification: { type: String },
          designation: { type: String },
          signature: { type: String },
          idNo: { type: String },
          date: { type: Date }
        }
      ],
      default: []
    }
  },

  // META
  status: {
    type: String,
    enum: ["draft", "final"],
    default: "draft"
  },

  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

ultrasonicSchema.index({ isDeleted: 1, customerId: 1, createdAt: -1 });

export default mongoose.model(
  "UltrasonicTestingReport",
  ultrasonicSchema
);

