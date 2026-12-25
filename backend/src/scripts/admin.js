/**
 * Manages admin accounts.
 *
 *   npm run admin -- list
 *   npm run admin -- create <email> [editor|super_admin]
 *   npm run admin -- password <email>
 *   npm run admin -- deactivate <email>
 *   npm run admin -- activate <email>
 *
 * Passwords are asked for, never passed on the command line.
 */
const readline = require('readline');
const mongoose = require('mongoose');
const env = require('../config/env');
const connectDB = require('../config/db');
const Admin = require('../modules/auth/admin.model');
const OtpSession = require('../modules/auth/otpSession.model');
const RefreshToken = require('../modules/auth/refreshToken.model');

const MIN_LENGTH = 10;
const ROLES = ['editor', 'super_admin'];

const askPassword = () =>
  new Promise((resolve, reject) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
    let answered = false;
    rl.question(`New password (at least ${MIN_LENGTH} characters): `, (answer) => {
      answered = true;
      rl.close();
      process.stdout.write('\n');
      if (Buffer.byteLength(answer) > 72) reject(new Error('The password is too long.')); // bcrypt ignores the rest
      else if (answer.length < MIN_LENGTH) reject(new Error(`The password must have at least ${MIN_LENGTH} characters.`));
      else resolve(answer);
    });
    rl.on('close', () => !answered && reject(new Error('No password was entered.')));
    rl._writeToOutput = () => {}; // do not show the password while typing
  });

const findAdmin = async (email) => {
  const admin = await Admin.findOne({ email });
  if (!admin) throw new Error(`There is no account for ${email}.`);
  return admin;
};

// Ends every session, so old logins stop working
const signOutEverywhere = (admin) =>
  Promise.all([RefreshToken.deleteMany({ adminId: admin._id }), OtpSession.deleteMany({ adminId: admin._id })]);

const commands = {
  async list() {
    const admins = await Admin.find().sort('email');
    admins.forEach((a) => console.log(`${a.email}  ${a.role}  ${a.isActive ? 'active' : 'deactivated'}`));
    if (!admins.length) console.log('No accounts yet.');
  },
  async create(email, role = 'editor') {
    if (!ROLES.includes(role)) throw new Error(`The role must be one of: ${ROLES.join(', ')}.`);
    if (!env.ADMIN_ALLOWED_EMAILS.includes(email)) {
      throw new Error(`Add ${email} to ADMIN_ALLOWED_EMAILS in backend/.env first.`);
    }
    if (await Admin.exists({ email })) throw new Error(`${email} already has an account.`);
    const passwordHash = await Admin.hashPassword(await askPassword());
    await Admin.create({ email, role, passwordHash, name: email.split('@')[0] });
    console.log(`Created ${email} as ${role}.`);
  },
  async password(email) {
    const admin = await findAdmin(email);
    admin.passwordHash = await Admin.hashPassword(await askPassword());
    await admin.save();
    await signOutEverywhere(admin);
    console.log(`Changed the password for ${email}.`);
  },
  async deactivate(email) {
    const admin = await findAdmin(email);
    admin.isActive = false;
    await admin.save();
    await signOutEverywhere(admin);
    console.log(`Deactivated ${email}.`);
  },
  async activate(email) {
    const admin = await findAdmin(email);
    admin.isActive = true;
    await admin.save();
    console.log(`Activated ${email}.`);
  }
};

const run = async () => {
  const [name, email, role] = process.argv.slice(2);
  if (!Object.hasOwn(commands, name ?? '') || (name !== 'list' && !email)) {
    throw new Error('Usage: npm run admin -- list | create <email> [role] | password <email> | deactivate <email> | activate <email>');
  }
  await connectDB();
  await commands[name](email?.trim().toLowerCase(), role);
};

run()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
