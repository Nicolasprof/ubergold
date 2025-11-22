import React, { useState, useEffect } from 'react';
import { Car, MapPin, Clock, User, Plus, Trash2, Navigation, ArrowRight, RefreshCw, DollarSign, Map, Loader2, StopCircle, Crown, Calendar, List, Play, X } from 'lucide-react';

// Componente Principal
export default function App() {
  // --- ESTADOS ---
  const [view, setView] = useState('dashboard'); 

  // MODIFICAÇÃO 1: Carregar dados salvos ao iniciar
  const [rides, setRides] = useState(() => {
    const savedRides = localStorage.getItem('uber_rides_data');
    return savedRides ? JSON.parse(savedRides) : [];
  });

  // Estado da Animação
  const [animationPhase, setAnimationPhase] = useState('idle'); 
  const [elapsedTime, setElapsedTime] = useState(0);

  // Dados do Formulário
  const [formData, setFormData] = useState(getInitialFormState());

  // Dados da Corrida Ativa
  const [activeRide, setActiveRide] = useState(null);
  const [fareDetails, setFareDetails] = useState(null);

  // MODIFICAÇÃO 2: Salvar dados sempre que a lista de corridas mudar
  useEffect(() => {
    localStorage.setItem('uber_rides_data', JSON.stringify(rides));
  }, [rides]);

  // --- FUNÇÕES AUXILIARES ---

  function getInitialFormState() {
    return {
      id: Date.now(),
      driverName: '',
      passengerName: 'Você',
      pickupLoc: '',
      stops: [''], 
      pickupTime: '',
      returnTime: '',
      tripDate: new Date().toISOString().split('T')[0],
      waitTime: 0,    
      roundTrip: false,
      serviceType: 'uberx'
    };
  }

  // Constantes de Preço
  const PRICING = {
    uberx: {
      base: 4.50, perKm: 1.95, perMin: 0.40, waitPerMin: 0.50, minFare: 6.00,
      color: 'text-yellow-600', carEmoji: '🚖', name: 'UberX'
    },
    black: {
      base: 6.75, perKm: 2.90, perMin: 0.65, waitPerMin: 1.10, minFare: 10.00,
      color: 'text-gray-900', carEmoji: '🚘', name: 'Black'
    }
  };

  // --- GERENCIAMENTO DO FORMULÁRIO ---

  const addStop = () => {
    if (formData.stops.length < 5) {
      setFormData({ ...formData, stops: [...formData.stops, ''] });
    }
  };

  const removeStop = (index) => {
    const newStops = formData.stops.filter((_, i) => i !== index);
    setFormData({ ...formData, stops: newStops });
  };

  const updateStop = (index, value) => {
    const newStops = [...formData.stops];
    newStops[index] = value;
    setFormData({ ...formData, stops: newStops });
  };

  // --- AÇÕES ---
  const handleScheduleRide = (e) => {
    e.preventDefault();
    const newRide = { ...formData, id: Date.now() };
    setRides([...rides, newRide]);
    setView('dashboard');
    setFormData(getInitialFormState());
  };

  const handleStartRide = (ride) => {
    setActiveRide(ride);
    setView('calculating');
    calculateRide(ride);
  };

  const handleDeleteRide = (id) => {
    if (window.confirm("Tem certeza que quer excluir esta corrida?")) {
      setRides(rides.filter(r => r.id !== id));
    }
  };

  // --- LÓGICA DE CÁLCULO E ANIMAÇÃO ---

  const simulateGoogleMapsApi = async (stopsCount) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const baseDistance = Math.floor(Math.random() * (20 - 3 + 1) + 3);
        const stopsDistance = stopsCount * 4.5; 
        const totalDistance = baseDistance + stopsDistance;
        const avgSpeedKmH = 30; 
        const totalTimeMinutes = (totalDistance / avgSpeedKmH) * 60;

        resolve({ distanceKm: totalDistance, durationMin: totalTimeMinutes });
      }, 2000);
    });
  };

  const calculateRide = async (ride) => {
    try {
      const routeData = await simulateGoogleMapsApi(ride.stops.length);
      const rates = PRICING[ride.serviceType];

      let finalDistance = routeData.distanceKm;
      let finalDuration = routeData.durationMin;

      if (ride.roundTrip) {
        finalDistance *= 2;
        finalDuration *= 2;
      }

      const distanceCost = finalDistance * rates.perKm;
      const timeCost = finalDuration * rates.perMin;
      const waitCost = ride.waitTime * rates.waitPerMin; 

      let totalCost = rates.base + distanceCost + timeCost + waitCost;
      totalCost += ride.stops.length * 2.00; 

      if (totalCost < rates.minFare) totalCost = rates.minFare;

      setFareDetails({
        cost: totalCost.toFixed(2),
        distance: finalDistance.toFixed(1),
        duration: Math.round(finalDuration),
        stops: ride.stops.length,
        waitTime: ride.waitTime,
        waitCost: waitCost.toFixed(2),
        category: ride.serviceType === 'black' ? 'BLACK' : 'X'
      });

      startAnimation();

    } catch (error) {
      console.error("Erro", error);
      setView('dashboard');
    }
  };

  const startAnimation = () => {
    setView('animation');
    setAnimationPhase('driving-in');
    setElapsedTime(0);
    setTimeout(() => setAnimationPhase('stopped'), 2000); 
    setTimeout(() => setAnimationPhase('boarding'), 3000); 
    setTimeout(() => setAnimationPhase('traveling'), 5000); 
  };

  useEffect(() => {
    let interval;
    if (animationPhase === 'traveling') {
      interval = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [animationPhase]);

  const handleDisembark = () => {
    setAnimationPhase('arrived'); 
    setTimeout(() => { setAnimationPhase('alighting'); }, 1000);
    setTimeout(() => { setView('result'); }, 3500);
  };

  const handleFinishAndRemove = () => {
    // Remove a corrida da lista após finalizar
    if (activeRide) {
      setRides(rides.filter(r => r.id !== activeRide.id));
    }
    setActiveRide(null);
    setView('dashboard');
  };

  // Formatador de Data
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}`;
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans overflow-hidden relative">

      {/* Fundo Decorativo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 right-10 w-32 h-32 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
      </div>

      <div className="w-full max-w-md bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-white/20 relative z-10 min-h-[600px] flex flex-col">

        {/* --- CABEÇALHO --- */}
        <div className={`p-4 text-white text-center relative z-20 transition-colors duration-500 flex items-center justify-between
          ${activeRide?.serviceType === 'black' ? 'bg-gray-900' : 'bg-gradient-to-r from-indigo-600 to-purple-600'}
        `}>
          {view === 'form' ? (
            <button onClick={() => setView('dashboard')} className="text-white/80 hover:text-white"><ArrowRight className="rotate-180" size={24}/></button>
          ) : <div className="w-6"></div>}

          <h1 className="text-xl font-bold flex items-center justify-center gap-2">
            <Car size={24} /> UberSimulator
          </h1>
          <div className="w-6"></div>
        </div>

        {/* --- VIEW 1: DASHBOARD (LISTA DE CORRIDAS) --- */}
        {view === 'dashboard' && (
          <div className="flex-1 flex flex-col p-6 overflow-hidden">
            <div className="flex justify-between items-end mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Agendamentos</h2>
                <p className="text-sm text-gray-500">{rides.length} corridas na fila</p>
              </div>
              <button 
                onClick={() => { setFormData(getInitialFormState()); setView('form'); }}
                className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold text-sm shadow-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
              >
                <Plus size={16} /> Nova
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pb-4">
              {rides.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-60">
                  <List size={48} className="mb-2"/>
                  <p>Nenhuma corrida agendada</p>
                </div>
              ) : (
                rides.map((ride) => (
                  <div key={ride.id} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow relative group">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${ride.serviceType === 'black' ? 'bg-black text-yellow-500 border-black' : 'bg-white text-indigo-600 border-indigo-600'}`}>
                          {ride.serviceType === 'black' ? 'Black' : 'UberX'}
                        </span>
                        <span className="text-xs font-bold text-gray-400 flex items-center gap-1">
                          <Calendar size={10}/> {formatDate(ride.tripDate)}
                          {ride.pickupTime && <><Clock size={10} className="ml-1"/> {ride.pickupTime}</>}
                        </span>
                      </div>
                      <button onClick={() => handleDeleteRide(ride.id)} className="text-gray-300 hover:text-red-500"><X size={16}/></button>
                    </div>

                    <div className="mb-3">
                      <div className="flex items-center gap-2 text-gray-800 font-bold">
                        <User size={16} className="text-gray-400"/> {ride.driverName}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 mt-1 truncate">
                        <MapPin size={14} className="text-green-500"/> {ride.pickupLoc}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 mt-1 truncate">
                         <ArrowRight size={14} className="text-gray-300"/> {ride.stops[ride.stops.length-1]}
                      </div>
                    </div>

                    <button 
                      onClick={() => handleStartRide(ride)}
                      className="w-full bg-gray-900 text-white py-2 rounded-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-black transition-colors"
                    >
                      <Play size={14} fill="white" /> INICIAR CORRIDA
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* --- VIEW 2: FORMULÁRIO (AGENDAR) --- */}
        {view === 'form' && (
          <div className="p-6 flex-1 overflow-y-auto custom-scrollbar">
             <div className="mb-4 pb-2 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-800">Nova Corrida</h2>
                <p className="text-xs text-gray-500">Preencha os dados para agendar</p>
             </div>

            <form onSubmit={handleScheduleRide} className="space-y-4">
              {/* Seletor de Categoria */}
              <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
                <button type="button" onClick={() => setFormData({...formData, serviceType: 'uberx'})} className={`flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${formData.serviceType === 'uberx' ? 'bg-white shadow text-indigo-600' : 'text-gray-400'}`}><Car size={16}/> X</button>
                <button type="button" onClick={() => setFormData({...formData, serviceType: 'black'})} className={`flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${formData.serviceType === 'black' ? 'bg-black shadow text-yellow-500' : 'text-gray-400'}`}><Crown size={16}/> Black</button>
              </div>

              {/* Motorista */}
              <div>
                  <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Motorista</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input required placeholder="Nome do Motorista" className="w-full pl-9 bg-gray-50 border border-indigo-100 rounded-xl px-2 py-2 focus:border-indigo-500 outline-none text-sm" value={formData.driverName} onChange={(e) => setFormData({...formData, driverName: e.target.value})} />
                  </div>
              </div>

              {/* Data e Hora */}
              <div className="grid grid-cols-2 gap-3">
                 <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Data</label>
                    <input type="date" className="w-full bg-gray-50 border border-indigo-100 rounded-xl px-2 py-2 text-sm text-gray-600" value={formData.tripDate} onChange={(e) => setFormData({...formData, tripDate: e.target.value})} />
                 </div>
                 <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Hora Embarque</label>
                    <input type="time" className="w-full bg-gray-50 border border-indigo-100 rounded-xl px-2 py-2 text-sm text-gray-600" value={formData.pickupTime} onChange={(e) => setFormData({...formData, pickupTime: e.target.value})} />
                 </div>
              </div>

              {/* Outros campos (Espera, Ida e volta) */}
              <div className="flex gap-3">
                 <div className="flex-1">
                    <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Espera (min)</label>
                    <input type="number" min="0" placeholder="0" className="w-full bg-gray-50 border border-indigo-100 rounded-xl px-2 py-2 text-sm text-center" value={formData.waitTime} onChange={(e) => setFormData({...formData, waitTime: parseInt(e.target.value) || 0})} />
                 </div>
                 <div className="flex items-end pb-2">
                    <label className="flex items-center gap-2 text-xs font-medium cursor-pointer text-indigo-600">
                       <input type="checkbox" checked={formData.roundTrip} onChange={(e) => setFormData({...formData, roundTrip: e.target.checked})} className="accent-indigo-600 w-4 h-4"/> Ida e Volta
                    </label>
                 </div>
              </div>

              {/* Rota */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <label className="text-[10px] font-bold text-gray-500 uppercase block">Itinerário</label>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 text-green-600"><Navigation size={12} /></div>
                  <input required placeholder="Partida" className="flex-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-1 ring-green-200 outline-none" value={formData.pickupLoc} onChange={(e) => setFormData({...formData, pickupLoc: e.target.value})} />
                </div>
                {formData.stops.map((stop, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 text-red-600"><MapPin size={12} /></div>
                    <input required placeholder={`Destino ${index+1}`} className="flex-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-1 ring-red-200 outline-none" value={stop} onChange={(e) => updateStop(index, e.target.value)} />
                    {formData.stops.length > 1 && <button type="button" onClick={() => removeStop(index)} className="text-gray-300 hover:text-red-500"><Trash2 size={14} /></button>}
                  </div>
                ))}
              </div>

              <button type="button" onClick={addStop} disabled={formData.stops.length >= 5} className="text-xs text-indigo-600 font-bold flex items-center gap-1 hover:bg-indigo-50 px-2 py-1 rounded mb-4"><Plus size={14} /> ADD PARADA</button>

              <button type="submit" className="w-full bg-black text-white py-3 rounded-xl font-bold text-lg shadow-lg hover:bg-gray-800 active:scale-95 transition-transform">
                Agendar Corrida
              </button>
            </form>
          </div>
        )}

        {/* --- VIEW 3: CALCULANDO --- */}
        {view === 'calculating' && (
          <div className="flex-1 bg-gray-50 flex flex-col items-center justify-center p-8 text-center animate-in fade-in">
            <Loader2 className="animate-spin text-indigo-600 mb-4" size={48}/>
            <h3 className="text-lg font-bold text-gray-800">Localizando {activeRide.driverName}...</h3>
            <p className="text-gray-500 text-sm">Preparando sua viagem agendada</p>
          </div>
        )}

        {/* --- VIEW 4: ANIMAÇÃO --- */}
        {view === 'animation' && activeRide && (
          <div className="flex-1 bg-blue-300 relative overflow-hidden flex flex-col items-center justify-center">
            <div className="absolute top-4 left-10 text-4xl animate-pulse">☁️</div>
            <div className="absolute bottom-24 w-full flex justify-around text-4xl opacity-80"><span>🏢</span><span>🌲</span><span>🏠</span><span>🌳</span></div>
            <div className="absolute bottom-0 w-full h-24 bg-gray-700 border-t-4 border-gray-600">
               <div className="w-full h-full flex items-center justify-center gap-8 overflow-hidden">
                  {['driving-in', 'traveling'].includes(animationPhase) ? (
                     [1,2,3,4,5].map(i => <div key={i} className="w-8 h-2 bg-white/50 animate-road-move"></div>)
                  ) : <div className="w-full flex justify-center gap-8 text-white/50">--- --- ---</div>}
               </div>
            </div>

            {/* Boneco / Passageiro */}
            {['driving-in', 'stopped', 'boarding'].includes(animationPhase) && (
              <div className={`absolute bottom-20 left-1/2 transform -translate-x-1/2 transition-all duration-500 ${animationPhase === 'boarding' ? 'scale-50 opacity-0 translate-y-10' : ''}`}>
                 <div className="bg-white px-2 py-1 rounded text-[10px] font-bold mb-1 shadow text-center border border-gray-200">{activeRide.pickupLoc}</div>
                 <div className="text-6xl animate-bounce drop-shadow-lg">🙋‍♀️</div>
              </div>
            )}

            {/* Carro */}
            <div className={`absolute bottom-16 transition-all duration-[1000ms] ease-in-out z-20 ${animationPhase === 'driving-in' ? '-left-40' : 'left-1/2 -translate-x-1/2'}`}>
               <div className="relative">
                  {(animationPhase === 'stopped' || animationPhase === 'boarding') && (
                     <div className="absolute -top-12 -right-8 bg-white p-2 rounded-xl rounded-bl-none shadow-lg text-xs font-bold whitespace-nowrap animate-bounce z-30">Sou {activeRide.driverName}!</div>
                  )}
                  <div className={`text-[7rem] relative z-10 transition-transform ${animationPhase === 'traveling' ? 'animate-bounce-gentle' : ''}`} style={{ filter: activeRide.serviceType === 'black' ? 'grayscale(100%) brightness(30%) contrast(120%)' : 'none' }}>🚖</div>
               </div>
            </div>

            {/* HUD de Viagem */}
            <div className="absolute top-0 left-0 w-full p-4">
               {animationPhase === 'traveling' ? (
                 <div className="bg-white/95 backdrop-blur rounded-xl p-4 shadow-xl border border-indigo-100 animate-in slide-in-from-top">
                    <div className="flex justify-between mb-3">
                       <div><h3 className="font-bold text-indigo-900 text-sm">Em viagem...</h3><p className="text-[10px] text-gray-500">{activeRide.stops[activeRide.stops.length-1]}</p></div>
                       <div className="text-2xl font-mono font-bold text-indigo-600">{elapsedTime}s</div>
                    </div>
                    <button onClick={handleDisembark} className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-lg shadow flex items-center justify-center gap-2"><StopCircle size={18} /> Desembarcar</button>
                 </div>
               ) : (
                 <div className="bg-white/80 px-4 py-2 rounded-full text-xs font-bold text-indigo-900 shadow inline-block">{animationPhase === 'driving-in' ? "Chegando..." : "Embarcando..."}</div>
               )}
            </div>

            {animationPhase === 'alighting' && (
              <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 animate-in zoom-in"><div className="text-6xl drop-shadow-lg animate-bounce">🙋‍♀️</div></div>
            )}
          </div>
        )}

        {/* --- VIEW 5: RECIBO --- */}
        {view === 'result' && fareDetails && (
          <div className="p-6 flex-1 bg-gray-50 flex flex-col items-center animate-in slide-in-from-bottom">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-inner ${activeRide.serviceType === 'black' ? 'bg-gray-800 text-yellow-500' : 'bg-green-100 text-green-600'}`}>
              {activeRide.serviceType === 'black' ? <Crown size={32} /> : <DollarSign size={32} />}
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-4">Corrida Finalizada</h2>

            <div className="w-full bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden mb-6">
              <div className={`p-3 text-white flex justify-between items-center ${activeRide.serviceType === 'black' ? 'bg-black' : 'bg-gray-500'}`}>
                 <span className="text-sm font-bold uppercase">Recibo {fareDetails.category}</span>
                 <span className="text-xs opacity-90 font-mono">{activeRide.tripDate ? formatDate(activeRide.tripDate) : 'Hoje'}</span>
              </div>
              <div className="p-4 space-y-2 text-sm">
                <div className="flex justify-between"><span>Motorista</span><span className="font-bold">{activeRide.driverName}</span></div>
                <div className="flex justify-between"><span>Distância</span><span className="font-bold">{fareDetails.distance} km</span></div>
                <div className="flex justify-between"><span>Tempo Viagem</span><span className="font-bold">{elapsedTime} s</span></div>
                {fareDetails.waitTime > 0 && <div className="flex justify-between text-orange-600"><span>Espera ({fareDetails.waitTime}min)</span><span className="font-bold">+ R$ {fareDetails.waitCost}</span></div>}
                <div className="pt-3 border-t mt-2 flex justify-between items-end">
                   <span className="font-bold text-gray-700">Total</span>
                   <span className="text-2xl font-extrabold text-green-600">R$ {fareDetails.cost.replace('.', ',')}</span>
                </div>
              </div>
            </div>

            <button onClick={handleFinishAndRemove} className="w-full bg-indigo-600 text-white px-6 py-4 rounded-xl font-bold shadow-lg hover:bg-indigo-700 flex items-center justify-center gap-2">
              <RefreshCw size={18} /> Concluir (Remover da Lista)
            </button>
          </div>
        )}

      </div>
      <style>{`@keyframes road-move { 0% { transform: translateX(100%); } 100% { transform: translateX(-100%); } } .animate-road-move { animation: road-move 0.6s linear infinite; } .animate-bounce-gentle { animation: bounce 1s infinite; }`}</style>
    </div>
  );
}
