/**
 * FRONTEND INTEGRATION EXAMPLES
 * 
 * Copy these functions into your frontend code to integrate with the backend
 * Works with React, Next.js, or any JavaScript frontend
 */

// ============================================
// CONFIGURATION
// ============================================

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

// ============================================
// 1. WAITLIST API
// ============================================

export async function joinWaitlist(name: string, email: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/waitlist`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to join waitlist");
    }

    return {
      success: true,
      message: data.data.message,
      userId: data.data.id,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
}

export async function getWaitlistStats() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/waitlist`);
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error("Failed to fetch waitlist stats:", error);
    return null;
  }
}

// ============================================
// 2. RAZORPAY PAYMENT API
// ============================================

export async function createPaymentOrder(
  email: string,
  amount: number,
  name?: string,
  phone?: string
) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/razorpay/create-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, amount, name, phone }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to create order");
    }

    return {
      success: true,
      ...data.data,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function verifyPayment(
  razorpay_order_id: string,
  razorpay_payment_id: string,
  razorpay_signature: string
) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/razorpay/verify-payment`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Payment verification failed");
    }

    return {
      success: true,
      order: data.data.order,
      message: data.data.message,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message,
    };
  }
}

// ============================================
// 3. RAZORPAY CHECKOUT (Browser Integration)
// ============================================

declare global {
  interface Window {
    Razorpay: any;
  }
}

export async function openRazorpayCheckout(
  amount: number,
  email: string,
  name?: string,
  phone?: string
) {
  // Step 1: Create order from backend
  const orderData = await createPaymentOrder(email, amount, name, phone);

  if (!orderData.success) {
    alert("Failed to create order: " + orderData.error);
    return;
  }

  // Step 2: Load Razorpay script if not already loaded
  if (!window.Razorpay) {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    document.body.appendChild(script);
  }

  // Step 3: Configure checkout options
  const options = {
    key: orderData.keyId, // From backend response
    amount: orderData.amount, // in paise
    currency: orderData.currency,
    name: "Smart Neuro Headband",
    description: "Pre-Order Your AI Memory Assistant",
    order_id: orderData.razorpayOrderId,
    prefill: {
      name: name || "",
      email: email,
      contact: phone || "",
    },
    theme: {
      color: "#3B82F6", // Blue
    },
    handler: async (response: any) => {
      // Step 4: Verify payment on backend
      const verifyResult = await verifyPayment(
        response.razorpay_order_id,
        response.razorpay_payment_id,
        response.razorpay_signature
      );

      if (verifyResult.success) {
        alert("✅ Payment successful! Your pre-order is confirmed.");
        console.log("Order:", verifyResult.order);
        // Redirect to success page or update UI
      } else {
        alert("❌ " + verifyResult.error);
      }
    },
    modal: {
      ondismiss: () => {
        console.log("Payment modal closed");
      },
    },
  };

  // Step 5: Open Razorpay checkout
  const rzp = new window.Razorpay(options);
  rzp.open();
}

// ============================================
// 4. ADMIN APIS
// ============================================

export async function getWaitlistUsers(adminApiKey?: string) {
  try {
    const headers: any = { "Content-Type": "application/json" };
    if (adminApiKey) {
      headers["x-api-key"] = adminApiKey;
    }

    const response = await fetch(`${API_BASE_URL}/api/admin/waitlist`, {
      headers,
    });

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error("Failed to fetch waitlist:", error);
    return null;
  }
}

export async function getAllOrders(adminApiKey?: string) {
  try {
    const headers: any = { "Content-Type": "application/json" };
    if (adminApiKey) {
      headers["x-api-key"] = adminApiKey;
    }

    const response = await fetch(`${API_BASE_URL}/api/admin/orders`, {
      headers,
    });

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error("Failed to fetch orders:", error);
    return null;
  }
}

// ============================================
// 5. REACT COMPONENTS EXAMPLES
// ============================================

/**
 * Example Waitlist Form Component (React)
 * Note: This is a JSX example. Use in a .tsx file with React imported.
 * 
 * export function WaitlistForm() {
 *   const [name, setName] = React.useState("");
 *   const [email, setEmail] = React.useState("");
 *   const [loading, setLoading] = React.useState(false);
 *
 *   const handleSubmit = async (e: React.FormEvent) => {
 *     e.preventDefault();
 *     setLoading(true);
 *
 *     const result = await joinWaitlist(name, email);
 *
 *     if (result.success) {
 *       alert(result.message);
 *       setName("");
 *       setEmail("");
 *     } else {
 *       alert("Error: " + result.message);
 *     }
 *
 *     setLoading(false);
 *   };
 *
 *   return (
 *     <form onSubmit={handleSubmit}>
 *       <input
 *         type="text"
 *         placeholder="Your name"
 *         value={name}
 *         onChange={(e) => setName(e.target.value)}
 *         required
 *       />
 *       <input
 *         type="email"
 *         placeholder="Your email"
 *         value={email}
 *         onChange={(e) => setEmail(e.target.value)}
 *         required
 *       />
 *       <button type="submit" disabled={loading}>
 *         {loading ? "Joining..." : "Join Waitlist"}
 *       </button>
 *     </form>
 *   );
 * }
 */
// export function WaitlistForm() {

/**
 * Example Payment Button Component (React)
 * Note: This is a JSX example. Use in a .tsx file with React imported.
 * 
 * export function PreOrderButton({
 *   amount = 4999,
 *   email,
 *   name,
 * }: {
 *   amount?: number;
 *   email: string;
 *   name?: string;
 * }) {
 *   const [loading, setLoading] = React.useState(false);
 *
 *   const handleClick = async () => {
 *     setLoading(true);
 *     await openRazorpayCheckout(amount, email, name);
 *     setLoading(false);
 *   };
 *
 *   return (
 *     <button onClick={handleClick} disabled={loading}>
 *       {loading ? "Loading..." : "Pre-Order Now"}
 *     </button>
 *   );
 * }
 */
// export function PreOrderButton({

// ============================================
// 6. ENVIRONMENT VARIABLES (For Frontend)
// ============================================

/**
 * Add this to your .env.local (frontend):
 * 
 * NEXT_PUBLIC_API_URL=http://localhost:3000
 * # or for production:
 * NEXT_PUBLIC_API_URL=https://your-backend.vercel.app
 */

/**
 * Example API Methods and React Components
 * Note: This file demonstrates integration patterns.
 * - Use joinWaitlist, createPaymentOrder, etc. in your frontend
 * - Use WaitlistForm and PreOrderButton components in .tsx files
 */
export default {
  joinWaitlist,
  getWaitlistStats,
  createPaymentOrder,
  verifyPayment,
  openRazorpayCheckout,
  getWaitlistUsers,
  getAllOrders,
  // Components should be defined in .tsx files:
  // WaitlistForm, PreOrderButton
};
