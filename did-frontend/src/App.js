import { useState, useEffect } from "react";
import { ethers } from "ethers";
import "./App.css";
import abi from "./SimpleDIDRegistry.json"; 

// 👇 PASTE YOUR LOCALHOST CONTRACT ADDRESS HERE 👇
const contractAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512"; 

function App() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState(null);

  const [did, setDid] = useState("");
  const [metadata, setMetadata] = useState("");
  const [resolvedDID, setResolvedDID] = useState(null);

  useEffect(() => {
    connectWallet();
  }, []);

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const signer = provider.getSigner();
        const accounts = await provider.send("eth_requestAccounts", []);
        
        setProvider(provider);
        setSigner(signer);
        setAccount(accounts[0]);

        const contract = new ethers.Contract(contractAddress, abi.abi, signer);
        setContract(contract);
      } catch (error) {
        console.error("Connection failed", error);
      }
    } else {
      alert("Please install MetaMask!");
    }
  };

  const registerDID = async () => {
    if (!contract) return;
    try {
      const tx = await contract.registerDID(did, metadata);
      await tx.wait();
      alert("✅ DID Registered Successfully!");
    } catch (error) {
      console.error(error);
      alert("Error: " + (error.reason || error.message));
    }
  };

  const updateDID = async () => {
    if (!contract) return;
    try {
      const tx = await contract.updateDID(did, metadata);
      await tx.wait();
      alert("✅ DID Updated Successfully!");
    } catch (error) {
      console.error(error);
      alert("Error: " + (error.reason || error.message));
    }
  };

  const revokeDID = async () => {
    if (!contract) return;
    try {
      const tx = await contract.revokeDID(did);
      await tx.wait();
      alert("⚠️ DID Revoked!");
    } catch (error) {
      console.error(error);
      alert("Error: " + (error.reason || error.message));
    }
  };

  const resolveDID = async () => {
    if (!contract) return;
    try {
      const data = await contract.resolveDID(did);
      setResolvedDID({
        metadata: data.metadata,
        owner: data.owner,
        valid: data.valid,
      });
    } catch (error) {
      console.error(error);
      alert("DID not found or error resolving");
    }
  };

  return (
    <div className="app-container">
      {/* Header */}
      <nav className="navbar">
        <div className="logo">🔐 DIMS Web3</div>
        <button className={`connect-btn ${account ? 'connected' : ''}`} onClick={connectWallet}>
          {account ? `${account.substring(0, 6)}...${account.substring(38)}` : "Connect Wallet"}
        </button>
      </nav>

      {/* Main Operations Card */}
      <div className="card">
        <h2>Manage Identity</h2>
        
        <div className="input-group">
          <label>Decentralized ID (DID)</label>
          <input 
            type="text" 
            placeholder="e.g., did:dims:student_01" 
            value={did}
            onChange={(e) => setDid(e.target.value)}
          />
        </div>

        <div className="input-group">
          <label>Metadata / Document</label>
          <input 
            type="text" 
            placeholder='e.g., {"name": "Alice", "role": "Student"}' 
            value={metadata}
            onChange={(e) => setMetadata(e.target.value)}
          />
        </div>

        <div className="button-group">
          <button className="btn btn-primary" onClick={registerDID}>Register</button>
          <button className="btn btn-update" onClick={updateDID}>Update</button>
          <button className="btn btn-revoke" onClick={revokeDID}>Revoke</button>
          <button className="btn btn-resolve" onClick={resolveDID}>Resolve (View)</button>
        </div>
      </div>

      {/* Results Section */}
      {resolvedDID && (
        <div className="card">
          <h2>🔍 Resolved Identity</h2>
          <div className="result-box">
            <div className="result-item">
              <strong>Owner:</strong> {resolvedDID.owner}
            </div>
            <div className="result-item">
              <strong>Status:</strong> 
              <span className={`status-badge ${resolvedDID.valid ? 'valid' : 'invalid'}`}>
                {resolvedDID.valid ? "Active & Valid" : "Revoked / Invalid"}
              </span>
            </div>
            <div className="result-item">
              <strong>Data:</strong>
              <div style={{marginTop: '10px', background: '#eee', padding: '10px', borderRadius: '6px', fontFamily: 'monospace'}}>
                {resolvedDID.metadata}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;