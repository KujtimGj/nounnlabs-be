import app, { connectDatabase } from "./app.js";

const port = Number(process.env.PORT || 4000);
if (!process.env.MONGODB_URI) {
  console.error("Set MONGODB_URI in backend/.env");
  process.exit(1);
}

connectDatabase().then(() => {
  app.listen(port, () => console.log(`Assessment API listening on ${port}`));
}).catch((error) => {
  console.error(error.message);
  process.exit(1);
});
