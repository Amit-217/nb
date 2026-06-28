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
    enum: ["Accepted", "Not Accepted", "Rejected"]
  }

}, { _id: false });

const ptSchema = new mongoose.Schema({

  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true
  },
  reportType: { type: String, default: "PT" },

  reportNo: { type: String, required: true },

  // JOB DETAILS
  jobDetails: {
    customer: { type: String },

    client: { type: String },

    reportDate: { type: Date },

    project: { type: String },

    inspectionDate: { type: Date },

    inspectionEndDate: { type: Date },

    referenceStandard: { type: String },

    inspectionTime: { type: String },

    acceptanceCriteria: { type: String },

    material: { type: String },

    stageOfInspection: {
      type: String,
      enum: ["After Welding", "After Casting", "After Machining", "After Forging"]
    },

    thickness: { type: String },

    extentOfExamination: {
      type: String
    },

    surfaceCondition: { type: String },

    typeOfJoint: {
      type: String,
      enum: ["Butt", "Corner", "T Joint", "NA"]
    },

    surfaceTemperature: { type: String },

    weldingProcess: {
      type: String,
      enum: ["SMAW", "GMAW", "FCAW", "SAW", "GTAW", "MAG", "N/A"]
    }
  },

  // METHOD DETAILS
  methodDetails: {

    penetrantMethod: {
      type: String,
      enum: ["Visible Method", "Fluorescent", "Dual"]
    },

    excessPenetrantRemovalMethod: {
      type: String,
      enum: ["Solvent Removal", "Water Washable", "Post Emulsifiable"]
    }

  },

  // CONSUMABLES DETAILS
  consumablesDetails: {

    penetrant: {
      manufacturer: {
        type: String,
      },
      batch: { type: String },
      expiryDate: { type: String }
    },

    developer: {
      manufacturer: {
        type: String,
      },
      batch: { type: String },
      expiryDate: { type: String }
    },

    cleaner: {
      manufacturer: {
        type: String,
      },
      batch: { type: String },
      expiryDate: { type: String }
    }

  },

  // METHOD DESCRIPTION
  methodDescription: {

    dwellTime: { type: String },

    lightIntensity: { type: String },

    developingTime: { type: String },

    lightEquipmentUsed: { type: String },

    postCleaning: { type: String },

    dryingTime: { type: String }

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

ptSchema.index({ isDeleted: 1, customerId: 1, createdAt: -1 });

export default mongoose.model(
  "LiquidPenetrantTestReport",
  ptSchema
);
