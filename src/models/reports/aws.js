const mongoose = require("mongoose");

const headerSchema = new mongoose.Schema({
  project: String,
  reportNo: String,

  weldIdentification: String,
  materialThickness: String,
  weldJointAWS: String,
  weldingProcess: String,
  qualityRequirementsSection: String,
  evaluation: String
}, { _id: false });

const tableRowSchema = new mongoose.Schema({
  lineNumber: Number,
  indicationLocation: String,
  transducerAngle: String,
  fromFace: String,
  leg: String,

  // Decibels (a, b, c, d)
  decibels: {
    a: String, // indication level
    b: String, // reference level
    c: String, // attenuation factor
    d: String  // indication rating
  },

  length: String,

  angularDistance: String, // sound path
  depth: String,           // depth from A-surface

  distance: {
    fromX: String,
    fromY: String
  },

  discontinuityInterpretation: String,
  evaluation: String
}, { _id: false });

const footerSchema = new mongoose.Schema({
  testDate: Date,
  inspectedBy: String,

  manufacturerOrContractor: String,
  authorizedBy: String,
  date: Date
}, { _id: false });

const awsUTSchema = new mongoose.Schema({

  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true
  },
  reportType: { type: String, default: "AWSUT" },


  header: headerSchema,

  inspectionTable: [tableRowSchema], // multiple rows

  footer: footerSchema

}, { timestamps: true });

module.exports = mongoose.model("AWS_UT_Report", awsUTSchema);
