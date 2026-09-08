import Razorpay from "razorpay";

/**
 * Initializes and returns the server-side Razorpay instance.
 * Credentials are read strictly from process.env and are never exposed to browser bundles.
 */
export function getRazorpayClient(): Razorpay | null {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (
    !key_id ||
    !key_secret ||
    key_id.trim() === "" ||
    key_secret.trim() === "" ||
    key_id === "rzp_test_your_key_id_here"
  ) {
    console.warn(
      "⚠️ RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is not configured in process.env. Falling back gracefully."
    );
    return null;
  }

  return new Razorpay({
    key_id,
    key_secret,
  });
}

export default getRazorpayClient;
