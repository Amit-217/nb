import mongoose from "mongoose";

const observationSchema = new mongoose.Schema({
  srNo: { type: Number },

  itemName: { type: String },

  measuredThickness: { type: String },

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
    enum: ["Ø5mm", "Ø10 mm"]
  },

  waveMode: {
    type: String,
    enum: ["Longitudinal"]
  },

  frequency: {
    type: String,
    enum: ["4 MHz", "5 MHz"]
  }

}, { _id: false });

const utgSchema = new mongoose.Schema({

    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true
    },
    reportType: { type: String, default: "UTG" },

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
      enum: [
        "After welding",
        "As Casting",
        "As Rolled",
        "As Forged",
        "In-service"
      ]
    },

    surfaceCondition: { type: String },

    extentOfExamination: {
      type: String,
      enum: ["10%", "100%", "Random", "Custom"]
    },

    surfaceTemperature: { type: String }
  },

  // 🟢 EQUIPMENT DETAILS
  equipmentDetails: {
    equipmentType: {
      type: String,
      enum: ["Modsonic", "EEC", "Waygate", "Custom"]
    },

    srNo: { type: String },

    make: {
      type: String,
      enum: ["Modsonic", "Waygate", "Kappawave", "Custom"]
    },

    calibrationDue: { type: Date },

    couplant: {
      type: String,
      enum: ["Oil", "Oil+ Grease", "Grease"]
    },

    basicCalibrationBlock: {
      type: String,
      enum: ["Step Block", "IIW V2", "IIW V1"]
    }
  },

  // 🟢 SEARCH UNIT DETAILS
  searchUnitDetails: {
    type: [searchUnitSchema],
    default: []
  },

  // 🟢 TECHNIQUE DETAILS
  techniqueDetails: {

    utMethod: {
      type: String,
      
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
  "UltrasonicThicknessGaugingReport",
  utgSchema
);