import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {

  const [customers, setCustomers] = useState([]);
  const [accountNumber, setAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [payments, setPayments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [historyAccount, setHistoryAccount] = useState("");
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchCustomers();
  }, []);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const fetchCustomers = async () => {

    try {

      const res = await fetch(`${API_URL}/customers/`);

      if (!res.ok) {
        setCustomers([]);
        return;
      }

      const data = await res.json();
      setCustomers(Array.isArray(data) ? data : []);

    } catch {
      setCustomers([]);
    }

  };

  const submitPayment = async () => {

    if (!accountNumber || !amount) {
      setMessage({ text: "Enter account number and amount", type: "error" });
      return;
    }

    // 🔹 Check account locally first (prevents 404 request)
    const exists = customers.some(c => c.account_number === accountNumber);

    if (!exists) {

      setMessage({
        text: `Account ${accountNumber} not found`,
        type: "error"
      });

      setAccountNumber("");
      setAmount("");
      return;
    }

    try {

      const res = await fetch(`${API_URL}/payments/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          account_number: accountNumber,
          amount: parseFloat(amount)
        })
      });

      const data = await res.json();

      const paymentId = data.payment?.id || "N/A";

      setMessage({
        text: `Payment Successful! ID: ${paymentId} | Amount: ₹${amount}`,
        type: "success"
      });

      setAccountNumber("");
      setAmount("");

      fetchCustomers();

    } catch {

      setMessage({
        text: "Server connection error",
        type: "error"
      });

      setAccountNumber("");
      setAmount("");

    }

  };

  const openHistory = async (acc) => {

    setHistoryAccount(acc);

    try {

      const res = await fetch(`${API_URL}/payments/${acc}/`);

      if (!res.ok) {
        setPayments([]);
        setShowModal(true);
        return;
      }

      const data = await res.json();
      setPayments(Array.isArray(data) ? data : []);

    } catch {
      setPayments([]);
    }

    setShowModal(true);

  };

  return (

    <div className="container">

      {message && (
        <div className={`message-popup ${message.type === "success" ? "msg-success" : "msg-error"}`}>
          {message.text}
        </div>
      )}

      <h1 className="title">
        Payment Collection System
      </h1>

      <div className="card">

        <h2>Loan Accounts</h2>

        <div className="tableWrapper">

          <table>

            <thead>
              <tr>
                <th>Account</th>
                <th>Date</th>
                <th>Interest</th>
                <th>Tenure</th>
                <th>EMI</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {customers.map((c) => (

                <tr key={c.account_number}>

                  <td data-label="Account">
                    {c.account_number}
                  </td>

                  <td data-label="Date">
                    {c.issue_date}
                  </td>

                  <td data-label="Interest">
                    {c.interest_rate}%
                  </td>

                  <td data-label="Tenure">
                    {c.tenure} Months
                  </td>

                  <td data-label="EMI">
                    ₹{c.emi_due}
                  </td>

                  <td data-label="Action">
                    <button
                      className="historyBtn"
                      onClick={() => openHistory(c.account_number)}
                    >
                      View History
                    </button>
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

      <div className="card paymentCard">

        <h2>Make a Quick Payment</h2>

        <div className="paymentForm">

          <input
            type="text"
            placeholder="Enter Account Number"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
          />

          <input
            type="number"
            placeholder="Enter Amount (₹)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <button onClick={submitPayment}>
            Confirm Payment
          </button>

        </div>

      </div>

      {showModal && (

        <div className="modalOverlay">

          <div className="modal">

            <div className="modalHeader">

              <h3>
                History: {historyAccount}
              </h3>

              <button
                className="closeBtn"
                onClick={() => setShowModal(false)}
              >
                ✕
              </button>

            </div>

            <div className="tableWrapper">

              <table>

                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>

                  {payments.length === 0 ? (

                    <tr>
                      <td colSpan="4" style={{ textAlign: "center" }}>
                        No transaction history found.
                      </td>
                    </tr>

                  ) : (

                    payments.map((p) => (

                      <tr key={p.id}>

                        <td data-label="ID">
                          {p.id}
                        </td>

                        <td data-label="Date">
                          {new Date(p.payment_date).toLocaleDateString()}
                        </td>

                        <td data-label="Amount">
                          ₹{p.payment_amount}
                        </td>

                        <td
                          data-label="Status"
                          style={{
                            color: "#10b981",
                            fontWeight: "bold"
                          }}
                        >
                          {p.status}
                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </div>

          </div>

        </div>

      )}

    </div>

  );
}

export default App;