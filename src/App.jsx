import { useState } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS, ABI } from "./contract";

function App() {
  const [account, setAccount] = useState("");
  const [balance, setBalance] = useState("");
  const [goal, setGoal] = useState("");
  const [duration, setDuration] = useState("");
  const [campaigns, setCampaigns] = useState([]);
  const [investmentAmount, setInvestmentAmount] = useState("");

  async function connectWallet() {
    if (!window.ethereum) {
      alert("Please install MetaMask");
      return;
    }

    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    setAccount(accounts[0]);

    loadBalance();
  }

  async function loadBalance() {
    const provider = new ethers.BrowserProvider(window.ethereum);

    const signer = await provider.getSigner();

    const address = await signer.getAddress();

    const balanceWei = await provider.getBalance(address);

    const balanceEth = ethers.formatEther(balanceWei);

    setBalance(Number(balanceEth).toFixed(4));
  }

  async function createCampaign() {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);

      const signer = await provider.getSigner();

      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        ABI,
        signer
      );

      const goalInWei = ethers.parseEther(goal);

      const tx = await contract.createCampaign(goalInWei, duration);

      await tx.wait();

      alert("Campaign created successfully");

      setGoal("");
      setDuration("");

      loadCampaigns();
    } catch (error) {
      console.error(error);
      alert("Transaction failed");
    }
  }

  async function loadCampaigns() {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);

      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        ABI,
        provider
      );

      const count = await contract.campaignCount();

      let loadedCampaigns = [];

      for (let i = 1; i <= Number(count); i++) {
        const campaign = await contract.campaigns(i);

        const investedAmount = await contract.investments(i, account || ethers.ZeroAddress);

        loadedCampaigns.push({
          id: i,
          creator: campaign.creator,
          goal: ethers.formatEther(campaign.goal),
          deadline: Number(campaign.deadline),
          amountRaised: ethers.formatEther(campaign.amountRaised),
          fundsWithdrawn: campaign.fundsWithdrawn,
          investedAmount: ethers.formatEther(investedAmount),
        });
      }

      setCampaigns(loadedCampaigns.reverse());
    } catch (error) {
      console.error(error);
    }
  }

  async function invest(campaignId) {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);

      const signer = await provider.getSigner();

      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        ABI,
        signer
      );

      const tx = await contract.invest(campaignId, {
        value: ethers.parseEther(investmentAmount),
      });

      await tx.wait();

      alert("Investment successful");

      loadCampaigns();
      loadBalance();
    } catch (error) {
      console.error(error);
      alert("Investment failed");
    }
  }

  async function withdrawFunds(campaignId) {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);

      const signer = await provider.getSigner();

      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        ABI,
        signer
      );

      const tx = await contract.withdrawFunds(campaignId);

      await tx.wait();

      alert("Funds withdrawn");

      loadCampaigns();
      loadBalance();
    } catch (error) {
      console.error(error);
      alert("Withdraw failed");
    }
  }

  async function refund(campaignId) {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);

      const signer = await provider.getSigner();

      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        ABI,
        signer
      );

      const tx = await contract.refund(campaignId);

      await tx.wait();

      alert("Refund successful");

      loadCampaigns();
      loadBalance();
    } catch (error) {
      console.error(error);
      alert("Refund failed");
    }
  }

  function shortenAddress(address) {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }

  function formatEth(value) {
    const number = Number(value);

    if (number >= 1) {
      return number.toFixed(2);
    }

    if (number >= 0.01) {
      return number.toFixed(4);
    }

    return number.toFixed(6);
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f172a, #020617)",
        color: "white",
        fontFamily: "Arial, sans-serif",
        padding: "40px",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "60px",
          }}
        >
          <div>
            <h1
              style={{
                fontSize: "48px",
                marginBottom: "10px",
                fontWeight: "bold",
              }}
            >
              BlockFund
            </h1>

            <p
              style={{
                color: "#94a3b8",
                fontSize: "18px",
              }}
            >
              Decentralized crowdfunding on Ethereum
            </p>
          </div>

          <div>
            {!account ? (
              <button
                onClick={connectWallet}
                style={{
                  background: "#8b5cf6",
                  color: "white",
                  border: "none",
                  padding: "14px 24px",
                  borderRadius: "14px",
                  fontSize: "16px",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                Connect Wallet
              </button>
            ) : (
              <div
                style={{
                  background: "rgba(255,255,255,0.08)",
                  padding: "16px",
                  borderRadius: "16px",
                  backdropFilter: "blur(10px)",
                }}
              >
                <p style={{ margin: 0 }}>
                  {shortenAddress(account)}
                </p>

                <p
                  style={{
                    margin: "6px 0 0 0",
                    color: "#22c55e",
                  }}
                >
                  {balance} Sepolia ETH
                </p>
              </div>
            )}
          </div>
        </div>

        <div
          style={{
            background: "rgba(255,255,255,0.06)",
            borderRadius: "24px",
            padding: "28px",
            marginBottom: "32px",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <h2 style={{ marginBottom: "18px" }}>
            How It Works
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "24px",
              color: "#cbd5e1",
              lineHeight: "1.7",
            }}
          >
            <div>
              <h3 style={{ color: "white", marginBottom: "12px" }}>
                For Fundraisers
              </h3>

              <ol style={{ paddingLeft: "20px" }}>
                <li>Connect your MetaMask wallet</li>
                <li>Create a campaign with funding goal and duration</li>
                <li>Wait for investors to fund your campaign</li>
                <li>
                  If your goal is reached before deadline, you can withdraw
                  the funds
                </li>
              </ol>
            </div>

            <div>
              <h3 style={{ color: "white", marginBottom: "12px" }}>
                For Investors
              </h3>

              <ol style={{ paddingLeft: "20px" }}>
                <li>Connect your MetaMask wallet</li>
                <li>Refresh campaigns and choose one to support</li>
                <li>Enter investment amount and invest with Sepolia ETH</li>
                <li>
                  If campaign goal is not reached before deadline, claim refund
                </li>
              </ol>
            </div>
          </div>
        </div>

        <div
          style={{
            background: "rgba(255,255,255,0.06)",
            borderRadius: "24px",
            padding: "32px",
            marginBottom: "40px",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <h2 style={{ marginBottom: "24px" }}>
            Create Campaign
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr auto",
              gap: "16px",
            }}
          >
            <input
              placeholder="Funding goal in ETH"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              style={{
                padding: "16px",
                borderRadius: "14px",
                border: "none",
                background: "#1e293b",
                color: "white",
                fontSize: "16px",
              }}
            />

            <input
              placeholder="Duration in minutes"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              style={{
                padding: "16px",
                borderRadius: "14px",
                border: "none",
                background: "#1e293b",
                color: "white",
                fontSize: "16px",
              }}
            />

            <button
              onClick={createCampaign}
              style={{
                background: "#22c55e",
                border: "none",
                color: "white",
                padding: "16px 24px",
                borderRadius: "14px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              Create
            </button>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "24px",
          }}
        >
          <h2>Campaigns</h2>

          <div
            style={{
              display: "flex",
              gap: "12px",
            }}
          >
            <input
              placeholder="Investment amount"
              value={investmentAmount}
              onChange={(e) => setInvestmentAmount(e.target.value)}
              style={{
                padding: "14px",
                borderRadius: "12px",
                border: "none",
                background: "#1e293b",
                color: "white",
              }}
            />

            <button
              onClick={loadCampaigns}
              style={{
                background: "#3b82f6",
                color: "white",
                border: "none",
                padding: "14px 20px",
                borderRadius: "12px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              Refresh
            </button>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "24px",
          }}
        >
          {campaigns.map((campaign) => {
            const progress = Math.min(
              (Number(campaign.amountRaised) / Number(campaign.goal)) * 100,
              100
            );

            const expired = Date.now() / 1000 > campaign.deadline;

            return (
              <div
                key={campaign.id}
                style={{
                  background: "rgba(255,255,255,0.06)",
                  borderRadius: "24px",
                  padding: "24px",
                  border: "1px solid rgba(255,255,255,0.08)",
                  backdropFilter: "blur(10px)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "20px",
                  }}
                >
                  <h3>Campaign #{campaign.id}</h3>

                  <span
                    style={{
                      background: expired ? "#dc2626" : "#16a34a",
                      padding: "6px 12px",
                      borderRadius: "999px",
                      fontSize: "12px",
                    }}
                  >
                    {expired ? "Ended" : "Active"}
                  </span>
                </div>

                <p style={{ color: "#94a3b8" }}>
                  {shortenAddress(campaign.creator)}
                </p>

                <div style={{ marginTop: "24px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "8px",
                    }}
                  >
                    <span>{formatEth(campaign.amountRaised)} ETH</span>
                    <span>{formatEth(campaign.goal)} ETH</span>
                  </div>

                  <div
                    style={{
                      height: "12px",
                      background: "#1e293b",
                      borderRadius: "999px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${progress}%`,
                        height: "100%",
                        background: "linear-gradient(90deg, #8b5cf6, #22c55e)",
                      }}
                    />
                  </div>
                </div>

                <p style={{ marginTop: "20px", color: "#94a3b8" }}>
                  Deadline:
                  <br />
                  {new Date(campaign.deadline * 1000).toLocaleString()}
                </p>

                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    marginTop: "24px",
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    onClick={() => invest(campaign.id)}
                    style={{
                      background: "#8b5cf6",
                      color: "white",
                      border: "none",
                      padding: "12px 16px",
                      borderRadius: "12px",
                      cursor: "pointer",
                      fontWeight: "bold",
                    }}
                  >
                    Invest
                  </button>

                  {campaign.creator.toLowerCase() === account.toLowerCase() && (
                    <button
                      onClick={() => withdrawFunds(campaign.id)}
                      style={{
                        background: "#22c55e",
                        color: "white",
                        border: "none",
                        padding: "12px 16px",
                        borderRadius: "12px",
                        cursor: "pointer",
                        fontWeight: "bold",
                      }}
                    >
                      Withdraw
                    </button>
                  )}

                  {Number(campaign.investedAmount) > 0 && (
                    <button
                      onClick={() => refund(campaign.id)}
                      style={{
                        background: "#ef4444",
                        color: "white",
                        border: "none",
                        padding: "12px 16px",
                        borderRadius: "12px",
                        cursor: "pointer",
                        fontWeight: "bold",
                      }}
                    >
                      Refund
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default App;
