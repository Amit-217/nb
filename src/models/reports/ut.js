import mongoose from "mongoose";

const observationSchema = new mongoose.Schema({
  srNo: { type: Number },

  jobDescription: { type: String },

  drawingOrJointNo: { type: String },

  size: { type: String },

  quantity: { type: Number },

  evaluation: {
    type: String,
    enum: ["No relevant Indication Found", "Relevant Indication Found"]
  },

  result: {
    type: String,
    enum: ["Accepted", "Not Accepted"]
  },

  remark: { type: String }

}, { _id: false });

const searchUnitSchema = new mongoose.Schema({
  searchUnit: { type: String },

  model: { type: String },

  angle: { type: String },

  srNo: { type: String },

  crystalSize: {
    type: String,
    enum: ["8x9 mm", "20x22 mm", "Ø10 mm", "Ø24 mm"]
  },

  waveMode: {
    type: String,
    enum: ["Shear", "Longitudinal"]
  },

  frequency: {
    type: String,
    enum: ["2 MHz", "4 MHz"]
  }

}, { _id: false });

const ultrasonicSchema = new mongoose.Schema({

customerId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Customer",
  required: true
  },
  reportType:{type:String,default:"UT"},

  reportNo: { type: String, required: true },

  // 🟢 JOB DETAILS
  jobDetails: {
    customer: { type: String },

    client: { type: String },

    reportDate: { type: Date },

    project: { type: String },

    inspectionDate: { type: Date },

    referenceStd: { type: String },

    inspectionTime: { type: String },

    acceptanceCriteria: { type: String },

    material: { type: String },

    stageOfInspection: {
      type: String,
      enum: ["After welding", "As Casting", "As Rolled", "As Forged"]
    },

    thickness: { type: String },

    extentOfExamination: {
      type: String,
      enum: ["10%", "100%", "To the maximum extent possible", "Custom"]
    },

    surfaceCondition: { type: String },

    typeOfJoint: {
      type: String,
      enum: ["Butt", "Corner", "T Joint", "NA"]
    },

    surfaceTemperature: { type: String }
  },

  // 🟢 EQUIPMENT DETAILS
  equipmentDetails: {
    equipmentType: {
      type: String,
      },

    srNo: { type: String },

    make: {
      type: String,
       },

    calibrationDue: { type: Date },

    couplant: {
      type: String,
      enum: ["Water", "Oil", "Oil+ Grease", "Starch"]
    },

    basicCalibrationBlock: {
      type: String,
      enum: ["IIW V1", "IIW V2"]
    }
  },

  // 🟢 SEARCH UNIT DETAILS (MULTIPLE)
  searchUnitDetails: {
    type: [searchUnitSchema],
    default: []
  },

  // 🟢 TECHNIQUE DETAILS
  techniqueDetails: {

    utMethod: {
      type: String,
      enum: ["Pulse Echo"]
    },

    referenceCalibrationBlock: {
      type: String,
    },

    utCalibrationMethod: {
      type: String,
      enum: ["By DAC Method", "DGS Method", "Backwall Reduction Method"]
    },

    scanningDb: { type: String },

    scanningSensitivity: {
      type: String,
    },

    angleProbeCalibration: {
      range: { type: String },
      firstPoint: { type: String },
      secondPoint: { type: String },
      thirdPoint: { type: String },
      refDb: { type: String }
    }
  },

  // 🟢 OBSERVATIONS
  observations: {
    type: [observationSchema],
    default: []
  },

  // 🟢 FINAL SECTION
  finalSection: {

    examinedBy: { type: String },

    customer: {
      name: { type: String },
      signature: { type: String },
      idNo: { type: String },
      date: { type: Date }
    },

    clientOrTPI: {
      name: { type: String },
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

  // 🟢 META
  status: {
    type: String,
    enum: ["draft", "final"],
    default: "draft"
  }

}, { timestamps: true });

export default mongoose.model(
  "UltrasonicTestingReport",
  ultrasonicSchema
);