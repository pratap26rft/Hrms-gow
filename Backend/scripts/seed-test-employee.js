/**
 * Seeds demo users for local testing (same JWT login flow as production).
 *
 * Roles in this codebase are hierarchical — there is NO separate `Admin`
 * enum. Effective “admin”: **CEO** (level 9), e.g. full payroll APIs via isCEO).
 *
 * Run: npm run seed:test-data   (Backend directory)
 */
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import Employee from "../src/models/employee.model.js";
import { hierarchyTable } from "../src/middlewares/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "../.env") });

const TEST_USER = {
  employeeId: "TEST-EMP-001",
  username: "Test Employee",
  email: "hrms.test@example.com",
  phoneNo: "9876543210",
  department: "Engineering",
  designation: "Software Engineer",
  role: "Employee",
  password: "TestEmployee@123",
  tenure: 1,
  joiningDate: new Date("2024-01-15"),
  reportsTo: null,
};

/** “Admin” in this HRMS ≈ CEO (see `isCEO` middleware, payroll routes). */
const TEST_CEO_ADMIN = {
  employeeId: "TEST-CEO-001",
  username: "HRMS Administrator",
  email: "hrms.admin@example.com",
  phoneNo: "9876543211",
  department: "Executive",
  designation: "Chief Executive Officer",
  role: "CEO",
  password: "TestCEO@123",
  tenure: 99,
  joiningDate: new Date("2020-01-01"),
  reportsTo: null,
};

function levelForRole(role) {
  const level = hierarchyTable[role]?.level;
  if (level == null) throw new Error(`Unknown role "${role}".`);
  return level;
}

async function upsertDemoUser(profile) {
  const { password: plainPassword, ...rest } = profile;
  const level = levelForRole(profile.role);

  let doc =
    (await Employee.findOne({ email: profile.email })) ||
    (await Employee.findOne({ employeeId: profile.employeeId }));

  if (doc) {
    Object.assign(doc, { ...rest, level, password: plainPassword });
    if (profile.role === "CEO") doc.reportsTo = null;
    await doc.save();
    console.log("Updated demo user:", profile.email);
    return;
  }

  await Employee.create({
    ...rest,
    level,
    password: plainPassword,
  });
  console.log("Created demo user:", profile.email);
}

try {
  const uri = process.env.MONGODB_URI || process.env.PROJECT_URL;
  if (!uri) {
    console.error("Set MONGODB_URI or PROJECT_URL in Backend/.env");
    process.exit(1);
  }

  await mongoose.connect(uri);

  await upsertDemoUser(TEST_USER);
  await upsertDemoUser(TEST_CEO_ADMIN);

  console.log("\n--- Demo logins ---");
  console.log(
    "Staff:     ",
    TEST_USER.email,
    "|",
    TEST_USER.password,
    "(" + TEST_USER.role + ", level",
    levelForRole(TEST_USER.role) + ")"
  );
  console.log(
    "CEO (admin-style):",
    TEST_CEO_ADMIN.email,
    "|",
    TEST_CEO_ADMIN.password,
    "(" + TEST_CEO_ADMIN.role + ", level",
    levelForRole(TEST_CEO_ADMIN.role),
    "= payroll/manage-all parity via isCEO)"
  );
} catch (e) {
  console.error(e);
  process.exit(1);
} finally {
  await mongoose.disconnect().catch(() => {});
}
