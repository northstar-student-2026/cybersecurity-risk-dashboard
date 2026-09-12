require("dotenv").config();
const dns = require("dns");
dns.setDefaultResultOrder("ipv4first");
const mongoose = require("mongoose");
const Question = require("./models/Question");

const questions = [
  // Access Control
  { questionText: "Does your organisation have a formal access control policy defining who can access systems and data?", category: "Access Control", type: "yes_no", weight: 3 },
  { questionText: "Are user accounts created, modified, and removed through a documented process?", category: "Access Control", type: "yes_no", weight: 2 },
  { questionText: "Are users granted access based on the principle of least privilege?", category: "Access Control", type: "yes_no", weight: 3 },
  { questionText: "Are privileged or administrator accounts restricted to authorised personnel only?", category: "Access Control", type: "yes_no", weight: 3 },
  { questionText: "Are user access rights reviewed periodically?", category: "Access Control", type: "yes_no", weight: 2 },
  { questionText: "Does the organisation enforce strong password policies (minimum length and complexity)?", category: "Access Control", type: "yes_no", weight: 3 },
  { questionText: "Is Multi-Factor Authentication (MFA) enabled for privileged or critical user accounts?", category: "Access Control", type: "yes_no", weight: 3 },
  { questionText: "Are inactive or unused user accounts disabled or removed promptly?", category: "Access Control", type: "yes_no", weight: 2 },

  // Data Protection
  { questionText: "Does your organisation classify sensitive information based on its level of confidentiality?", category: "Data Protection", type: "yes_no", weight: 2 },
  { questionText: "Is sensitive data encrypted when stored (data at rest)?", category: "Data Protection", type: "yes_no", weight: 3 },
  { questionText: "Is sensitive data encrypted when transmitted over networks (data in transit)?", category: "Data Protection", type: "yes_no", weight: 3 },
  { questionText: "Are important business data backed up regularly?", category: "Data Protection", type: "yes_no", weight: 3 },
  { questionText: "Are backup copies stored securely in an off-site or cloud location?", category: "Data Protection", type: "yes_no", weight: 2 },
  { questionText: "Are backup files tested regularly to ensure successful data restoration?", category: "Data Protection", type: "yes_no", weight: 2 },
  { questionText: "Is access to confidential information restricted to authorised personnel only?", category: "Data Protection", type: "yes_no", weight: 3 },
  { questionText: "Are obsolete or confidential records securely deleted or destroyed when no longer required?", category: "Data Protection", type: "yes_no", weight: 1 },

  // Network Security
  { questionText: "Is a firewall installed and properly configured to protect the organisation's network?", category: "Network Security", type: "yes_no", weight: 3 },
  { questionText: "Are operating systems, applications, and firmware updated regularly with security patches?", category: "Network Security", type: "yes_no", weight: 3 },
  { questionText: "Is anti-virus or endpoint protection software installed and regularly updated on all devices?", category: "Network Security", type: "yes_no", weight: 3 },
  { questionText: "Is the organisation's wireless network secured using WPA2/WPA3 encryption and a strong password?", category: "Network Security", type: "yes_no", weight: 2 },
  { questionText: "Is remote access to organisational systems protected using a VPN or other secure access solution?", category: "Network Security", type: "yes_no", weight: 3 },
  { questionText: "Is network activity monitored to detect suspicious or unauthorised behaviour?", category: "Network Security", type: "yes_no", weight: 2 },
  { questionText: "Are security logs collected and reviewed regularly to identify potential security incidents?", category: "Network Security", type: "yes_no", weight: 2 },
  { questionText: "Are unnecessary network services and open ports disabled or restricted?", category: "Network Security", type: "yes_no", weight: 1 },

  // Incident Response
  { questionText: "Does your organisation have a documented incident response plan?", category: "Incident Response", type: "yes_no", weight: 3 },
  { questionText: "Are employees aware of how to report cybersecurity incidents?", category: "Incident Response", type: "yes_no", weight: 2 },
  { questionText: "Are cybersecurity incidents investigated to identify their root causes?", category: "Incident Response", type: "yes_no", weight: 3 },
  { questionText: "Does the organisation have procedures to contain and recover from cybersecurity incidents?", category: "Incident Response", type: "yes_no", weight: 3 },
  { questionText: "Are lessons learned from previous cybersecurity incidents reviewed and used to improve security controls?", category: "Incident Response", type: "yes_no", weight: 2 },
  { questionText: "Are cybersecurity incidents documented and recorded for future reference?", category: "Incident Response", type: "yes_no", weight: 2 },
  { questionText: "Are roles and responsibilities for incident response clearly assigned to staff?", category: "Incident Response", type: "yes_no", weight: 2 },
  { questionText: "Are incident response and disaster recovery procedures tested regularly?", category: "Incident Response", type: "yes_no", weight: 3 },

  // Physical Security
  { questionText: "Is physical access to offices, server rooms, and sensitive areas restricted to authorised personnel only?", category: "Physical Security", type: "yes_no", weight: 3 },
  { questionText: "Are visitors required to sign in and escorted while in restricted areas?", category: "Physical Security", type: "yes_no", weight: 2 },
  { questionText: "Are servers, networking equipment, and critical IT assets stored in secure locations?", category: "Physical Security", type: "yes_no", weight: 3 },
  { questionText: "Are employees required to lock or log off their computers when leaving their workstations unattended?", category: "Physical Security", type: "yes_no", weight: 2 },
  { questionText: "Are CCTV cameras or other physical monitoring systems used to protect sensitive areas?", category: "Physical Security", type: "yes_no", weight: 1 },
  { questionText: "Are confidential paper documents stored securely and disposed of safely when no longer required?", category: "Physical Security", type: "yes_no", weight: 1 },
  { questionText: "Are environmental controls available to protect critical IT equipment?", category: "Physical Security", type: "yes_no", weight: 2 },
  { questionText: "Are portable devices physically protected against theft or unauthorised access?", category: "Physical Security", type: "yes_no", weight: 2 },
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 30000,
      connectTimeoutMS: 30000,
      tls: true,
      tlsAllowInvalidCertificates: false,
    });
    console.log("✅ MongoDB connected!");

    await Question.deleteMany({});
    console.log("🗑️  Cleared existing questions");

    await Question.insertMany(questions);
    console.log("✅ 40 questions inserted successfully!");

    const count = await Question.countDocuments();
    console.log(`📊 Total questions in database: ${count}`);

    mongoose.connection.close();
    console.log("✅ Done! Database connection closed.");

  } catch (error) {
    console.error("❌ Seed failed:", error.message);
    process.exit(1);
  }
};

seedDB();