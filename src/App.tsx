import './App.css'
import React, { useState, type ChangeEvent } from 'react';

// Interface para tipar a resposta da API ViaCEP
interface AddressData {
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}

const App: React.FC = () => {
  const [cep, setCep] = useState<string>('');
  const [address, setAddress] = useState<AddressData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);

  const fetchAddress = async (cepValue: string) => {
    const cleanCep = cepValue.replace(/\D/g, '');
    
    if (cleanCep.length !== 8) {
      setAddress(null);
      return;
    }

    setLoading(true);
    setError(false);

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data: AddressData = await response.json();

      if (data.erro) {
        setError(true);
        setAddress(null);
      } else {
        setAddress(data);
        setError(false);
      }
    } catch (err) {
      setError(true);
      setAddress(null);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCep(value);

    // Busca automática ao atingir 8 dígitos
    if (value.replace(/\D/g, '').length === 8) {
      fetchAddress(value);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 font-sans">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Busca de CEP</h1>
        <p className="text-gray-500 text-sm mb-6">Consulte endereços de forma dinâmica</p>

        <div className="mb-6">
          <label htmlFor="cep" className="block text-sm font-semibold text-gray-700 mb-2">
            Digite o CEP
          </label>
          <input
            type="text"
            id="cep"
            value={cep}
            onChange={handleInputChange}
            onBlur={() => fetchAddress(cep)}
            placeholder="00000000"
            maxLength={8}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-mono"
          />
          
          <div className="h-6 mt-1">
            {loading && <p className="text-blue-500 text-xs font-bold animate-pulse">BUSCANDO...</p>}
            {error && <p className="text-red-500 text-xs font-bold uppercase">CEP não encontrado.</p>}
          </div>
        </div>

        <div className="space-y-4 bg-gray-50 p-5 rounded-xl border border-gray-100">
          <Detail label="Logradouro" value={address?.logradouro} />
          <Detail label="Bairro" value={address?.bairro} />
          <div className="grid grid-cols-2 gap-4">
            <Detail label="Cidade" value={address?.localidade} />
            <Detail label="Estado" value={address?.uf} />
          </div>
        </div>
      </div>
    </div>
  );
};

// Sub-componente para organizar a exibição dos dados
const Detail = ({ label, value }: { label: string; value?: string }) => (
  <div>
    <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>
    <p className="text-gray-700 font-medium border-b border-gray-200 pb-1">
      {value || "---"}
    </p>
  </div>
);

export default App;
