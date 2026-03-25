import mongoose from "mongoose";

const inspectionActivitySchema = new mongoose.Schema({
  srNo: { type: String }, // 1, 2, 3

  title: { type: String }, // main heading (optional)

  points: [
    {
      key: { type: String }, // a, b, c

      description: { type: String }
    }
  ]

}, { _id: false });
const itemSchema = new mongoose.Schema({
  srNo: { type: String },

  description: { type: String },

  drawingOrHeatNo: { type: String },

  quantity: { 

  offered: { type: Number },

  inspected: { type: Number },

  accepted: { type: Number },

  hold: { type: Number },

  reject: { type: Number },
  
},

  inspectionType: {
    type: String,
    enum: ["STAGE", "FINAL"]
  }

}, { _id: false });

const documentRefSchema = new mongoose.Schema({
  document: { type: String },
  referenceNumber: { type: String },
  revisionNo: { type: String }
}, { _id: false });

const calibrationSchema = new mongoose.Schema({
  equipment: { type: String },
  idNumber: { type: String },
  calibrationDate: { type: Date },
  dueDate: { type: Date },
  nablCertified: {
    type: String,
    enum: ["Yes", "No"]
  }
}, { _id: false });

const ivrSchema = new mongoose.Schema({

  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true
    },
    reportType:{type:String,default:"TPI"},

  irNo: { type: String, required: true },

  irRevision: { type: String },

  inspectionDate: { type: Date },

  client: { type: String },

  inspectionLocation: { type: String },

  project: { type: String },

  approvedQapNo: { type: String },

  clientPoNo: { type: String },

  approvedQapDate: { type: Date },

  poAmendmentNo: { type: String },

  partName: { type: String },

  poDate: { type: Date },

  inspectionStage: { type: String },

clientDetails:{
    customerCallRef: { type: String },
    callDate: { type: Date },
    contactPerson: { type: String },
    inspectionAttendDate: { type: Date },
  },

vendorDetails: {
  vendor: { type: String },
  vendorContactPerson: { type: String },
  subVendor: { type: String },
  phone: { type: String },
},
  
extraVisitDate: { type: String },

comment: { type: String },

  // 🟢 ITEMS TABLE
  items: {
    type: [itemSchema],
    default: []
  },

  // 🟢 INSPECTION ACTIVITIES
  inspectionActivities: {
  type: [inspectionActivitySchema],
  default: []
},

  conclusion: { type: String },

  // 🟢 REFERENCE DOCUMENTS
  referenceDocuments: {
    type: [documentRefSchema],
    default: []
  },

  // 🟢 CALIBRATION STATUS
  calibrationStatus: {
    type: [calibrationSchema],
    default: []
  },

  // 🟢 FINAL SECTION
  finalSection: {

    vendor: {
      name: { type: String },
      signature: { type: String },
      date: { type: Date }
    },

    inspector: {
      name: { type: String },
      signature: { type: String },
      date: { type: Date }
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
  "InspectionVisitReport",
  ivrSchema
);