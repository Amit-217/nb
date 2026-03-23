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

const magneticParticleSchema = new mongoose.Schema({


  customerId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Customer",
  required: true
  },
  reportType:{type:String,default:"MPT"},
  reportNo: { type: String, required: true },

  // 🟢 JOB DETAILS
  jobDetails: {
    customer: { type: String },
    client: { type: String },
    reportDate: { type: Date },
    inspectionDate: { type: Date },
    referenceStd: { type: String },
    acceptanceCriteria: { type: String },
    inspectionTime: { type: String },

    stageOfInspection: {
      type: String,
      enum: ["After welding", "As Casting", "After Machining"]
    },

    material: { type: String },

    extentOfExamination: {
      type: String,
      enum: ["10%", "100%", "To the maximum extent possible", "Custom"]
    },

    thickness: { type: String },

    typeOfJoint: {
      type: String,
      enum: ["Butt", "Corner", "T Joint", "NA"]
    },

    surfaceCondition: { type: String },

    weldingProcess: {
      type: String,
      enum: ["SMAW", "GMAW", "FCAW", "SAW", "GTAW", "MAG"]
    }
  },

  // 🟢 EQUIPMENT DETAILS
  equipmentDetails: {
    equipmentType: {
      type: String,
      enum: ["Yoke"]
    },
    srNo: { type: String },
    make: {
      type: String,
      enum: ["EECI", "Ferrochem", "Custom"]
    },
    calibrationDue: { type: Date },
    yokeSpacing: { type: String },
    pieGaugeCalibration: {
      type: String,
      enum: ["Done"]
    }
  },

  // 🟢 MEDIUM DETAILS
  mediumDetails: {
    blackInk: {
      manufacturer: {
        type: String,
        enum: ["Pradeep", "Dyeglo", "Ferrochem", "MR Chem", "Magnaflux", "Custom"]
      },
      batchNo: { type: String },
      expiryDate: { type: String }
    },
    whiteContrast: {
      manufacturer: {
        type: String,
        enum: ["Pradeep", "Dyeglo", "Ferrochem", "MR Chem", "Magnaflux", "Custom"]
      },
      batchNo: { type: String },
      expiryDate: { type: String }
    }
  },

  // 🟢 METHOD DESCRIPTION
  methodDescription: {
    method: {
      type: String,
      enum: ["Visible", "Fluorescent"]
    },
    lightIntensity: { type: String },
    magnetizationType: {
      type: String,
      enum: ["Longitudinal", "Circular", "Longitudinal & Circular"]
    },
    lightEquipmentUsed: {
      type: String,
      enum: ["Bulb"]
    },
    magnetizingMethod: {
      type: String,
      enum: ["Wet Continuous", "Dry Continuous", "Wet Residual", "Dry Residual"]
    },
    bathConcentration: {
      type: String,
      enum: ["Ready Bath", "Custom"]
    },
    demagnetization: {
      type: String,
      enum: ["Done", "N/A"]
    },
    magneticFieldDirectionVerifiedBy: {
      type: String,
      enum: ["Pie Gauge"]
    },
    gaussMeterReading: { type: String },
    current: { type: String },
    currentType: {
      type: String,
      enum: ["AC", "DC", "HWDC", "Custom"]
    },
    postCleaning: {
      type: String,
      enum: ["Done"]
    }
  },

  // 🟢 OBSERVATIONS (MULTIPLE)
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
  formatNo: { type: String },

  status: {
    type: String,
    enum: ["draft", "final"],
    default: "draft"
  }

}, { timestamps: true });

export default mongoose.model(
  "MagneticParticleExaminationReport",
  magneticParticleSchema
);