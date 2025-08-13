import React from 'react';
import { LoaderCircle } from 'lucide-react';

const Loader = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center h-screen w-screen bg-background text-text-primary">
      <LoaderCircle className="w-12 h-12 animate-spin text-primary mb-4" />
      {message && <p className="text-lg text-text-secondary">{message}</p>}
    </div>
  );
};

export default Loader;
