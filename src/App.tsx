import { useState } from "react";
import { generateMnemonic, mnemonicToSeed } from "bip39";
import { derivePath } from "ed25519-hd-key";
import { Keypair } from "@solana/web3.js";



type Wallet = {
  publicKey: string,
  privateKey: string,
  index: number,
}

const App = () => {
 
const [seedPhrase, setSeedPhrase] = useState('');
const [currentIndex, setCurrentIndex] = useState(0);
const [wallets, setWallets] = useState<Wallet[]>([]);
const [show, setShow] = useState(false);

  
 const createSeedPhrase = async() => {
  // it will generate seed phrase
  const mnemonic= await generateMnemonic();
   console.log(mnemonic);
   setSeedPhrase(mnemonic);
 }

 const addWallet = async () => {
   if(!seedPhrase) {
     alert('Create seed phrase');
     return;
   }

    // get the crypotographyseed by passing seedPhrase(12words)
    const seed = await mnemonicToSeed(seedPhrase);
    //derivation of path (here 501-->solana)
    const path = `m/44'/501'/${currentIndex}'/0'`;
    // after getting the path, we need derived seed
    const derivedSeed = derivePath(path, seed.toString("hex")).key;

    // create a key pair from derivedSeed
    const keyPair = Keypair.fromSeed(derivedSeed);

    //get the public key from keypair
    const generatedPublicKey = keyPair.publicKey.toBase58();
    //get the private or secret key 
    const secretKey = keyPair.secretKey;
    // readable privateKey
    const hexString = Array.from(secretKey).map((b) => b.toString(16).padStart(2,'0')).join('');
    setWallets(prev => [...prev, {publicKey: generatedPublicKey, privateKey: hexString, index: currentIndex}]);
    setCurrentIndex(prev =>prev+1);
  
}
    
return (
  <main className="min-h-screen w-full bg-linear-to-b from-[#020024] to-[#090979] text-white p-10 flex flex-col items-center">
    <h1 className='text-3xl font-bold mb-8'>Solana Web Wallet</h1>
    
    <button 
      className="bg-amber-50 text-black py-2 px-6 rounded-full font-semibold cursor-pointer" 
      onClick={createSeedPhrase}
    >
      Generate Seed Phrase
    </button>

    {seedPhrase && (
      <div className="grid grid-cols-3 gap-2 mt-6 w-full">
        {seedPhrase.split(" ").map((word, index) => (
          <div className="bg-white/10 backdrop-blur-md rounded p-2 text-center border border-white/20" key={index}>
            <span className="opacity-50 mr-2">{index + 1}.</span>{word}
          </div>
        ))}
      </div>
    )}
     
    <button 
      className="bg-white text-black mt-8 py-2 px-8 rounded-full font-semibold disabled:opacity-50" 
      onClick={addWallet}
      disabled={!seedPhrase}
    >
      Add Wallet
    </button> 
    <div className="mt-10 w-full max-w-2xl space-y-4">
      {wallets.map((wallet, i) => (
        <div key={i} className="p-4 bg-white/5 rounded-xl border border-white/10 break-all">
          <h3 className="font-bold text-amber-400">Account {wallet.index + 1}</h3>
          <button onClick={() => setShow(!show)} className="bg-amber-50 text-black mt-2 mb-2 px-2.5 py-1 rounded-2xl">{show ? "Hide private key" : "Show private key"}</button>
          <p className="text-sm mt-1"><span className="font-mono">Public:</span> {wallet.publicKey}</p>
          <p className="text-xs mt-1"><span className="font-mono">Private:</span>
            {show ? wallet.privateKey : "*".repeat(wallet.privateKey.length/2)}
          </p>
        </div>
      ))}
    </div>
  </main>
);
}

export default App
