import mongoose from "mongoose";

const observationSchema = new mongoose.Schema({
  srNo: { type: Number },

  jobDescription: { type: String },

  drawingOrJointNo: { type: String },

  size: { type: String },

  quantity: { type: Number },

  interpretation: {
    type: String,
    enum: ["No relevant Indication Found", "Relevant Indication Found"]
  },

  evaluation: {
    type: String,
    enum: ["Accepted", "Not Accepted"]
  }

}, { _id: false });

const magneticParticleSchema = new mongoose.Schema({


  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true
  },
  reportType: { type: String, default: "MPT" },
  reportNo: { type: String, required: true },

  // JOB DETAILS
  jobDetails: {
    customer: { type: String },
    client: { type: String },
    project: { type: String },
    reportDate: { type: Date },
    inspectionDate: { type: Date },
    inspectionEndDate: { type: Date },
    referenceStd: { type: String },
    acceptanceCriteria: { type: String },
    inspectionTime: { type: String },

    stageOfInspection: {
      type: String,
      enum: ["After Welding", "After Casting", "After Machining","After Forging"]
    },

    material: { type: String },

    extentOfExamination: { type: String },

    thickness: { type: String },

    typeOfJoint: {
      type: String,
      enum: ["Butt", "Corner", "T Joint", "N/A"]
    },

    surfaceCondition: { type: String },

    weldingProcess: {
      type: String,
      enum: ["SMAW", "GMAW", "FCAW", "SAW", "GTAW", "MAG","N/A"]
    }
  },

  // EQUIPMENT DETAILS
  equipmentDetails: {
    equipmentType: {
      type: String,
      
    },
    srNo: { type: String },
    make: { type: String },
    calibrationDue: { type: Date },
    yokeSpacing: { type: String },
    pieGaugeCalibration: {
      type: String,
      enum: ["Done"]
    }
  },

  // MEDIUM DETAILS
  mediumDetails: {
    blackInk: {
      manufacturer: { type: String },
      batchNo: { type: String },
      expiryDate: { type: String }
    },
    whiteContrast: {
      manufacturer: { type: String },
      batchNo: { type: String },
      expiryDate: { type: String }
    }
  },

  // METHOD DESCRIPTION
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
    },
    magnetizingMethod: {
      type: String,
      enum: ["Wet Continuous", "Dry Continuous", "Wet Residual", "Dry Residual"]
    },
    bathConcentration: { type: String },
    demagnetization: {
      type: String,
      enum: ["Done", "N/A"]
    },
    magneticFieldDirectionVerifiedBy: {
      type: String,
    },
    gaussMeterReading: { type: String },
    current: { type: String },
    currentType: { type: String },
    postCleaning: {
      type: String,
      enum: ["Done"]
    }
  },

  // OBSERVATIONS (MULTIPLE)
  observations: {
    type: [observationSchema],
    default: []
  },

  // FINAL SECTION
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

  // META
  formatNo: { type: String },

  status: {
    type: String,
    enum: ["draft", "final"],
    default: "draft"
  },

  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

magneticParticleSchema.index({ isDeleted: 1, customerId: 1, createdAt: -1 });

export default mongoose.model(
  "MagneticParticleExaminationReport",
  magneticParticleSchema
);
