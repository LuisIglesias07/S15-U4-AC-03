"use client";
import { useState, useEffect, ChangeEvent } from 'react';
import * as tf from '@tensorflow/tfjs';

export default function Calculadora() {
  // Definimos los tipos de estado para TypeScript
  const [modeloActual, setModeloActual] = useState<tf.LayersModel | null>(null);
  const [operacion, setOperacion] = useState<'suma' | 'resta'>('suma'); 
  const [valA, setValA] = useState('');
  const [valB, setValB] = useState('');
  const [resultado, setResultado] = useState<string | null>(null);

  // Cargar el modelo cuando cambia la operación
  useEffect(() => {
    async function cambiarModelo() {
      setModeloActual(null); // Resetear mientras carga
      setResultado(null);
      
      const path = operacion === 'suma' 
        ? '/modelo_suma/model.json' 
        : '/modelo_resta/model.json';
      
      try {
        const m = await tf.loadLayersModel(path);
        setModeloActual(m);
        console.log(`Modelo de ${operacion} cargado correctamente`);
      } catch (err) {
        console.error("Error cargando el modelo:", err);
      }
    }
    cambiarModelo();
  }, [operacion]);

  const calcular = async () => {
    if (!modeloActual || valA === '' || valB === '') return;

    // Crear tensor [1 ejemplo, 2 entradas]
    const input = tf.tensor2d([[parseFloat(valA), parseFloat(valB)]]);
    
    // Predecir
    const prediccion = modeloActual.predict(input) as tf.Tensor;
    const data = await prediccion.data();
    
    // Mostrar resultado
    setResultado(data[0].toFixed(2));
    
    // Limpiar memoria
    input.dispose();
    prediccion.dispose();
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full">
        <h1 className="text-2xl font-bold text-center mb-6 text-purple-600">Calculadora Neuronal</h1>
        
        {/* Selector de Operación */}
        <div className="flex justify-center gap-4 mb-6">
          <button 
            onClick={() => setOperacion('suma')}
            className={`px-4 py-2 rounded font-bold transition ${operacion === 'suma' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            Suma (+)
          </button>
          <button 
            onClick={() => setOperacion('resta')}
            className={`px-4 py-2 rounded font-bold transition ${operacion === 'resta' ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            Resta (-)
          </button>
        </div>

        {/* Inputs */}
        <div className="space-y-4">
          <div className="flex flex-col">
            <label className="text-sm text-gray-600 mb-1">Primer Número</label>
            <input 
              type="number" 
              value={valA} 
              onChange={(e: ChangeEvent<HTMLInputElement>) => setValA(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-purple-500 text-black"
            />
          </div>
          
          <div className="flex flex-col">
            <label className="text-sm text-gray-600 mb-1">Segundo Número</label>
            <input 
              type="number" 
              value={valB} 
              onChange={(e: ChangeEvent<HTMLInputElement>) => setValB(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-purple-500 text-black"
            />
          </div>
          
          <button 
            onClick={calcular}
            disabled={!modeloActual}
            className="w-full bg-purple-600 text-white py-3 rounded hover:bg-purple-700 disabled:bg-gray-400 transition font-bold"
          >
            {modeloActual ? '🔮 Calcular con IA' : '⏳ Cargando Cerebro...'}
          </button>
        </div>

        {/* Resultado */}
        {resultado && (
          <div className="mt-6 text-center p-4 bg-purple-50 rounded border border-purple-100 animate-pulse">
            <p className="text-purple-800 text-sm font-semibold">La IA predice:</p>
            <p className="text-5xl font-bold text-purple-900 mt-2">{resultado}</p>
          </div>
        )}
      </div>
    </div>
  );
}