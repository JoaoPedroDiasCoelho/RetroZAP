
import React, { useRef } from 'react';
import { Upload, FileText } from 'lucide-react';

interface FileUploaderProps {
  onFileLoaded: (text: string) => void;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileLoaded }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      onFileLoaded(text);
    };
    reader.readAsText(file, 'UTF-8');
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-[#111b21] rounded-3xl border-2 border-dashed border-gray-700 hover:border-[#00a884] transition-all group max-w-md w-full mx-auto shadow-2xl">
      <div className="p-6 bg-[#202c33] rounded-full mb-6 group-hover:scale-110 transition-transform">
        <Upload className="w-12 h-12 text-[#00a884]" />
      </div>
      <h2 className="text-2xl font-bold mb-2 text-white">Sua Retrospectiva</h2>
      <p className="text-gray-400 text-center mb-8">
        Exporte sua conversa do WhatsApp (sem mídia) e arraste o arquivo .txt aqui para ver a mágica.
      </p>
      
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".txt"
        className="hidden"
      />
      
      <button
        onClick={() => fileInputRef.current?.click()}
        className="flex items-center gap-2 px-8 py-3 bg-[#00a884] hover:bg-[#06cf9c] text-[#0b141a] font-bold rounded-full transition-colors"
      >
        <FileText className="w-5 h-5" />
        Selecionar Arquivo
      </button>
    </div>
  );
};

export default FileUploader;
