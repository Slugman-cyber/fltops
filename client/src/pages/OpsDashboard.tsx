import { useMemo, useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { useFlights, useUpdateFlightStatus, useDeleteFlight } from "@/hooks/use-flights";
import { StatusBadge } from "@/components/StatusBadge";
import { format, isPast, differenceInMinutes, parseISO } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Plane, Calendar, Phone, Trash2, ArrowRight, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

// Helper for live clock
function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="text-right">
      <div className="text-2xl font-mono font-bold text-slate-900 leading-none">
        {format(time, "HH:mm:ss")}
      </div>
      <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
        Local Time
      </div>
    </div>
  );
}

export default function OpsDashboard() {
  const [, setLocation] = useLocation();
  const { data: flights, isLoading, error } = useFlights();
  const updateStatus = useUpdateFlightStatus();
  const deleteFlight = useDeleteFlight();

  useEffect(() => {
    if (sessionStorage.getItem("ops_auth") !== "true") {
      setLocation("/");
    }
  }, [setLocation]);

  // Sort: Earliest ETD first
  const sortedFlights = useMemo(() => {
    if (!flights) return [];
    return [...flights].sort((a, b) => {
      // Primary sort: Active flights (In Flight) bubble to top if they are overdue
      // Actually requirements say "Sort by ETD". Let's stick to that but keep it simple.
      return new Date(a.departureTime).getTime() - new Date(b.departureTime).getTime();
    });
  }, [flights]);

  const handleStatusChange = (id: number, newStatus: string) => {
    updateStatus.mutate({ id, status: newStatus });
  };

  const handleDelete = (id: number) => {
    deleteFlight.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <Plane className="w-12 h-12 text-primary animate-pulse" />
        <p className="mt-4 text-slate-500 font-medium animate-pulse">Loading Ops Board...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <AlertTriangle className="w-8 h-8 text-red-600" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">System Error</h2>
        <p className="text-slate-500 mt-2 max-w-md">{error.message}</p>
        <Button onClick={() => window.location.reload()} className="mt-6" variant="outline">
          Retry Connection
        </Button>
      </div>
    );
  }

  // --- Stats for dashboard header ---
  const activeFlights = sortedFlights.filter(f => f.status === "In Flight").length;
  const scheduledFlights = sortedFlights.filter(f => f.status === "Scheduled").length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8">
        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Operations Board</h1>
            <div className="flex gap-4 mt-2">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <strong>{activeFlights}</strong> Active
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <strong>{scheduledFlights}</strong> Scheduled
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-between md:justify-end gap-4 bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
            <LiveClock />
          </div>
        </div>

        {/* Content Area */}
        {sortedFlights.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-slate-300">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plane className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No flights scheduled</h3>
            <p className="text-slate-500">The tarmac is clear.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {sortedFlights.map((flight) => {
                const isOverdue = flight.status === 'In Flight' && isPast(new Date(flight.arrivalTime));
                const isUrgent = isOverdue;

                return (
                  <motion.div
                    key={flight.id}
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={cn(
                      "bg-white rounded-xl border shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden",
                      isUrgent ? "border-red-300 shadow-red-100 ring-1 ring-red-100" : "border-slate-200"
                    )}
                  >
                    <div className="p-5 flex flex-col lg:flex-row lg:items-center gap-6">
                      
                      {/* Status Column */}
                      <div className="lg:w-32 flex-shrink-0">
                        <StatusBadge status={flight.status} isOverdue={isOverdue} />
                      </div>

                      {/* Info Grid */}
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
                        
                        {/* Aircraft */}
                        <div className="flex flex-col">
                          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Aircraft</span>
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600 font-bold text-xs">
                              {flight.flightType[0]}
                            </div>
                            <div>
                              <div className="font-mono font-bold text-lg text-slate-900">{flight.aircraftReg}</div>
                              <div className="text-xs text-slate-500 font-medium">To: {flight.destination} • {flight.flightType} • {flight.soulsOnBoard} SOB</div>
                            </div>
                          </div>
                        </div>

                        {/* Pilot */}
                        <div className="flex flex-col">
                          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Pilot</span>
                          <div className="font-semibold text-slate-900">{flight.pilotName}</div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono mt-0.5">
                            <Phone className="w-3 h-3" />
                            {flight.pilotPhone}
                          </div>
                        </div>

                        {/* Times */}
                        <div className="flex flex-col">
                          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Departure</span>
                          <div className="font-mono font-medium text-slate-700 text-sm flex items-center gap-2">
                            {format(new Date(flight.departureTime), "HH:mm")}
                            <span className="text-xs text-slate-400">Local</span>
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {format(new Date(flight.departureTime), "MMM d")}
                          </div>
                        </div>

                        <div className="flex flex-col">
                          <span className={cn(
                            "text-xs font-bold uppercase tracking-wider mb-1",
                            isOverdue ? "text-red-500 animate-pulse" : "text-slate-400"
                          )}>Arrival (Est)</span>
                          <div className={cn(
                            "font-mono font-medium text-sm flex items-center gap-2",
                            isOverdue ? "text-red-600 font-bold" : "text-slate-700"
                          )}>
                            {format(new Date(flight.arrivalTime), "HH:mm")}
                            <span className={cn("text-xs", isOverdue ? "text-red-400" : "text-slate-400")}>Local</span>
                          </div>
                          {flight.status === 'In Flight' && (
                             <div className="text-xs text-slate-400 mt-0.5">
                               In approx {Math.max(0, differenceInMinutes(new Date(flight.arrivalTime), new Date()))} mins
                             </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-3 lg:border-l lg:border-slate-100 lg:pl-6 pt-4 lg:pt-0 border-t border-slate-100 lg:border-t-0 mt-2 lg:mt-0 justify-end">
                        
                        {flight.status !== "Cancelled" && flight.status === "Scheduled" && (
                          <Button 
                            size="sm" 
                            className="bg-amber-500 hover:bg-amber-600 text-white font-semibold shadow-lg shadow-amber-500/20"
                            onClick={() => handleStatusChange(flight.id, "In Flight")}
                            disabled={updateStatus.isPending}
                          >
                            <Plane className="w-4 h-4 mr-2" /> Depart
                          </Button>
                        )}

                        {flight.status === "In Flight" && (
                          <Button 
                            size="sm" 
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-lg shadow-emerald-600/20"
                            onClick={() => handleStatusChange(flight.id, "Arrived")}
                            disabled={updateStatus.isPending}
                          >
                            <CheckCircle className="w-4 h-4 mr-2" /> Arrive
                          </Button>
                        )}

                        {flight.status === "Scheduled" && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleStatusChange(flight.id, "Cancelled")}
                            disabled={updateStatus.isPending}
                          >
                            Cancel
                          </Button>
                        )}

                        {flight.status === "Arrived" && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            className="text-slate-400 hover:text-primary"
                            onClick={() => handleStatusChange(flight.id, "Scheduled")}
                          >
                            <Clock className="w-4 h-4 mr-2" /> Reset
                          </Button>
                        )}

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-300 hover:text-red-600 hover:bg-red-50">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Flight Plan?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently remove flight <span className="font-mono font-bold text-slate-900">{flight.aircraftReg}</span> from the operations board.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={() => handleDelete(flight.id)}>
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>

                    </div>
                    {isOverdue && (
                      <div className="bg-red-50 px-5 py-2 border-t border-red-100 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-600 animate-pulse" />
                        <span className="text-xs font-bold text-red-700 uppercase tracking-wide">
                          Attention: Flight is past estimated arrival time
                        </span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
}
