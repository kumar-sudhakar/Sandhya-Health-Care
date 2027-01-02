
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../../services/api";

function PaymentPage() {
    const { token } = useParams();

    const [booking, setBooking] = useState(null);
    const [razorpayKeyId, setRazorpayKeyId] = useState("");
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [error, setError] = useState("");
    const [paymentMessage, setPaymentMessage] = useState("");
    const [paymentSuccess, setPaymentSuccess] = useState(false);

    // Fetch secure payment details
    useEffect(() => {
        const fetchPaymentDetails = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await API.get(
                    `/api/payments/${token}`
                );

                if (response.data.success) {
                    setBooking(response.data.booking);
                    setRazorpayKeyId(
                        response.data.razorpayKeyId
                    );

                    if (
                        response.data.booking.paymentStatus === "Paid"
                    ) {
                        setPaymentSuccess(true);
                    }
                } else {
                    setError(
                        "Unable to retrieve payment details."
                    );
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load payment details. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchPaymentDetails();
        } else {
            setError("Invalid payment link.");
            setLoading(false);
        }
    }, [token]);

    // Load Razorpay Checkout script
    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            if (window.Razorpay) {
                resolve(true);
                return;
            }

            const script = document.createElement("script");

            script.src =
                "https://checkout.razorpay.com/v1/checkout.js";

            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);

            document.body.appendChild(script);
        });
    };

    // Format date
    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    // Format INR amount
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        }).format(amount);
    };

    // Start Razorpay payment
    const handlePayment = async () => {
        try {
            setProcessing(true);
            setPaymentMessage("");
            setError("");

            const scriptLoaded = await loadRazorpayScript();

            if (!scriptLoaded) {
                throw new Error(
                    "Unable to load Razorpay Checkout. Please check your internet connection and try again."
                );
            }

            // Create payment order through backend
            const orderResponse = await API.post(
                `/api/payments/${token}/order`
            );

            if (!orderResponse.data.success) {
                throw new Error(
                    orderResponse.data.message ||
                    "Unable to create payment order."
                );
            }

            const {
                order,
                razorpayKeyId: keyId,
            } = orderResponse.data;

            if (!keyId || !order?.id) {
                throw new Error(
                    "Payment configuration is incomplete. Please contact support."
                );
            }

            const options = {
                key: keyId,
                amount: order.amount,
                currency: order.currency,
                name: "Sandhya Health Care Services Private Limited",
                description: `Payment for ${booking.service}`,
                order_id: order.id,

                theme: {
                    color: "#0f766e",
                },

                modal: {
                    ondismiss: () => {
                        setProcessing(false);
                        setPaymentMessage(
                            "Payment window closed. You can try again whenever you are ready."
                        );
                    },
                },

                handler: async (response) => {
                    try {
                        setVerifying(true);
                        setProcessing(true);
                        setPaymentMessage(
                            "Verifying your payment securely..."
                        );

                        // Verify payment through backend
                        const verificationResponse = await API.post(
                            `/api/payments/${token}/verify`,
                            {
                                razorpay_order_id:
                                    response.razorpay_order_id,

                                razorpay_payment_id:
                                    response.razorpay_payment_id,

                                razorpay_signature:
                                    response.razorpay_signature,
                            }
                        );

                        if (verificationResponse.data.success) {
                            setPaymentSuccess(true);
                            setPaymentMessage(
                                "Your payment has been verified successfully."
                            );

                            setBooking((previous) => ({
                                ...previous,
                                paymentStatus: "Paid",
                            }));
                        } else {
                            throw new Error(
                                verificationResponse.data.message ||
                                "Payment verification failed."
                            );
                        }
                    } catch (verificationError) {
                        setPaymentMessage(
                            verificationError.response?.data?.message ||
                            verificationError.message ||
                            "Payment verification could not be completed. Please contact support before attempting another payment."
                        );
                    } finally {
                        setVerifying(false);
                        setProcessing(false);
                    }
                },
            };

            const razorpay = new window.Razorpay(options);

            razorpay.on("payment.failed", (response) => {
                setProcessing(false);
                setPaymentMessage(
                    response.error?.description ||
                    "Payment failed. Please try again."
                );
            });

            razorpay.open();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to start payment. Please try again."
            );

            setProcessing(false);
        }
    };

    // Loading screen
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>

                    <p className="text-slate-600">
                        Loading payment details...
                    </p>
                </div>
            </div>
        );
    }

    // Error screen
    if (error && !booking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-10">
                <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
                    <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-3xl mx-auto mb-5">
                        !
                    </div>

                    <h1 className="text-2xl font-bold text-slate-800 mb-3">
                        Payment Link Unavailable
                    </h1>

                    <p className="text-slate-600 mb-6">
                        {error}
                    </p>

                    <Link
                        to="/"
                        className="inline-block bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition"
                    >
                        Return to Homepage
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
            <div className="bg-white rounded-2xl shadow-lg max-w-lg w-full overflow-hidden">

                {/* Header */}
                <div className="bg-teal-700 text-white text-center px-6 py-8">
                    <div className="w-16 h-16 bg-white text-teal-700 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
                        {paymentSuccess ? "✓" : "₹"}
                    </div>

                    <h1 className="text-2xl font-bold mb-2">
                        {paymentSuccess
                            ? "Payment Successful"
                            : "Complete Your Payment"}
                    </h1>

                    <p className="text-teal-100 text-sm">
                        Sandhya Health Care Services Private Limited
                    </p>
                </div>

                <div className="p-6 sm:p-8">

                    <p className="text-center text-slate-600 mb-7">
                        {paymentSuccess
                            ? "Your booking payment has been successfully verified."
                            : "Your booking has been approved. Please complete the full payment using our secure payment gateway."}
                    </p>

                    {/* Booking details */}
                    <div className="space-y-5">

                        <div className="border-b border-slate-100 pb-4">
                            <p className="text-sm text-slate-500 mb-1">
                                Healthcare Service
                            </p>

                            <p className="font-semibold text-slate-800">
                                {booking.service}
                            </p>
                        </div>

                        <div className="border-b border-slate-100 pb-4">
                            <p className="text-sm text-slate-500 mb-1">
                                Requested Date
                            </p>

                            <p className="font-semibold text-slate-800">
                                {formatDate(booking.requestedDate)}
                            </p>
                        </div>

                        <div className="border-b border-slate-100 pb-4">
                            <p className="text-sm text-slate-500 mb-1">
                                Service Duration
                            </p>

                            <p className="font-semibold text-slate-800">
                                {booking.duration}
                            </p>
                        </div>

                        <div className="border-b border-slate-100 pb-4">
                            <p className="text-sm text-slate-500 mb-2">
                                Payment Status
                            </p>

                            <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                                paymentSuccess
                                    ? "bg-green-100 text-green-700"
                                    : "bg-amber-100 text-amber-700"
                            }`}>
                                {paymentSuccess
                                    ? "Paid"
                                    : booking.paymentStatus}
                            </span>
                        </div>

                        {/* Approved amount */}
                        <div className="bg-teal-50 rounded-xl p-5 text-center">
                            <p className="text-sm text-teal-700 mb-2">
                                Total Approved Amount
                            </p>

                            <p className="text-3xl font-bold text-teal-800">
                                {formatCurrency(booking.finalPrice)}
                            </p>

                            <p className="text-xs text-teal-600 mt-2">
                                Full payment for your approved booking
                            </p>
                        </div>
                    </div>

                    {/* Payment result message */}
                    {paymentMessage && (
                        <div className={`mt-6 rounded-lg p-4 text-sm text-center ${
                            paymentSuccess
                                ? "bg-green-50 text-green-700"
                                : "bg-amber-50 text-amber-800"
                        }`}>
                            {paymentMessage}
                        </div>
                    )}

                    {/* Error message */}
                    {error && booking && (
                        <div className="mt-6 rounded-lg bg-red-50 text-red-700 p-4 text-sm text-center">
                            {error}
                        </div>
                    )}

                    {/* Pay button */}
                    {!paymentSuccess && (
                        <button
                            type="button"
                            onClick={handlePayment}
                            disabled={
                                processing ||
                                verifying ||
                                !razorpayKeyId ||
                                booking.paymentStatus === "Paid"
                            }
                            className="w-full mt-7 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-400 disabled:cursor-not-allowed text-white py-3.5 rounded-lg font-semibold transition shadow-md"
                        >
                            {verifying
                                ? "Verifying Payment..."
                                : processing
                                    ? "Processing..."
                                    : `Pay ${formatCurrency(booking.finalPrice)}`}
                        </button>
                    )}

                    {/* Security note */}
                    <div className="mt-6 bg-slate-50 rounded-xl p-4 text-center">
                        <p className="text-sm text-slate-600">
                            Your payment is processed securely through Razorpay.
                            Your payment details are verified by our server.
                        </p>
                    </div>

                    {paymentSuccess && (
                        <div className="mt-6 text-center">
                            <p className="text-sm text-green-700 font-medium mb-4">
                                Thank you for choosing our healthcare services.
                            </p>

                            <Link
                                to="/"
                                className="inline-block bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition"
                            >
                                Return to Homepage
                            </Link>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="border-t border-slate-100 px-6 py-5 text-center">
                    <p className="text-xs text-slate-400">
                        © {new Date().getFullYear()} Sandhya Health Care Services Private Limited.
                        All rights reserved.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default PaymentPage;
