import { useState, useMemo, useEffect } from "react";
import { Header } from "@/components/Header";
import { useFlights } from "@/hooks/use-flights";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format, isSameDay, startOfMonth, endOfMonth, eachDayOfInterval, isWithinInterval } from "date-fns";
import { Plane, Calendar as CalendarIcon, History, FileDown, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { DateRange } from "react-day-picker";
import { useLocation } from "wouter";
import * as XLSX from "xlsx";

export default function MovementHistory() {
  const [, setLocation] = useLocation();
  const { data: flights, isLoading } = useFlights();

  useEffect(() => {
    if (sessionStorage.getItem("ops_auth") !== "true") {
      setLocation("/");
    }
  }, [setLocation]);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(),
    to: new Date(),
  });

  const dailyMovements = useMemo(() => {
    if (!flights || !dateRange?.from) return [];
    
    return flights.filter(f => {
      const depDate = new Date(f.departureTime);
      if (dateRange.to) {
        return isWithinInterval(depDate, { start: dateRange.from!, end: dateRange.to });
      }
      return isSameDay(depDate, dateRange.from!);
    }).sort((a, b) => new Date(a.departureTime).getTime() - new Date(b.departureTime).getTime());
  }, [flights, dateRange]);

  const exportToExcel = () => {
    if (dailyMovements.length === 0) return;

    const data = dailyMovements.map(f => ({
      "Date": format(new Date(f.departureTime), "yyyy-MM-dd"),
      "Registration": f.aircraftReg,
      "Pilot": f.pilotName,
      "Phone": f.pilotPhone,
      "Destination": (f as any).destination || "Wickenby",
      "Type": f.flightType,
      "SOB": f.soulsOnBoard,
      "Departure": format(new Date(f.departureTime), "HH:mm"),
      "Arrival": format(new Date(f.arrivalTime), "HH:mm"),
      "Status": f.status
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Movements");
    
    const fileName = `Wickenby_Movements_${format(dateRange?.from || new Date(), "yyyy-MM-dd")}${dateRange?.to ? `_to_${format(dateRange.to, "yyyy-MM-dd")}` : ""}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  const movementCountsByDay = useMemo(() => {
    if (!flights) return {};
    const counts: Record<string, number> = {};
    flights.forEach(f => {
      const depDate = format(new Date(f.departureTime), "yyyy-MM-dd");
      counts[depDate] = (counts[depDate] || 0) + 1;
    });
    return counts;
  }, [flights]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <History className="w-12 h-12 text-primary animate-spin" />
        <p className="mt-4 text-slate-500 font-medium">Loading History...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Movement History</h1>
            <p className="text-slate-500">Wickenby Aerodrome Home-Based Aircraft Movements</p>
          </div>
          <Button 
            onClick={exportToExcel} 
            disabled={dailyMovements.length === 0}
            className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 h-12 px-6 shadow-lg shadow-emerald-600/20"
          >
            <FileDown className="w-5 h-5" />
            Export Excel
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Calendar Sidebar */}
          <Card className="lg:col-span-4 border-slate-200 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-primary" />
                Select Date Range
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="range"
                selected={dateRange}
                onSelect={setDateRange}
                className="rounded-md border-0"
                modifiers={{
                  hasMovement: (date) => !!movementCountsByDay[format(date, "yyyy-MM-dd")]
                }}
                modifiersClassNames={{
                  hasMovement: "font-bold text-primary underline decoration-2 underline-offset-4"
                }}
              />
            </CardContent>
          </Card>

          {/* Summary Area */}
          <div className="lg:col-span-8 space-y-4">
            <Card className="border-slate-200 shadow-sm overflow-hidden">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center justify-between py-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Plane className="w-5 h-5 text-primary" />
                  {dateRange?.from && dateRange?.to ? (
                    isSameDay(dateRange.from, dateRange.to) 
                      ? `Movements on ${format(dateRange.from, "MMMM do, yyyy")}`
                      : `Movements from ${format(dateRange.from, "MMM do")} to ${format(dateRange.to, "MMM do")}`
                  ) : "Select a range"}
                </CardTitle>
                <Badge variant="outline" className="bg-white border-slate-200">
                  {dailyMovements.length} Total
                </Badge>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[500px]">
                  <AnimatePresence mode="wait">
                    {dailyMovements.length === 0 ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center py-20 text-slate-400"
                      >
                        <Plane className="w-12 h-12 mb-3 opacity-20" />
                        <p>No movements recorded for this date.</p>
                      </motion.div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {dailyMovements.map((flight) => (
                          <motion.div
                            key={flight.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="p-4 hover:bg-slate-50/50 transition-colors"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-3">
                                <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded">
                                  {flight.aircraftReg}
                                </span>
                                <Badge variant="secondary" className="text-[10px] uppercase tracking-wider">
                                  {flight.flightType}
                                </Badge>
                              </div>
                              <div className="text-xs font-mono text-slate-500">
                                {format(new Date(flight.departureTime), "HH:mm")} - {format(new Date(flight.arrivalTime), "HH:mm")}
                              </div>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                              <div className="text-slate-600 font-medium">
                                Pilot: {flight.pilotName}
                              </div>
                              <div className="text-slate-400">
                                {flight.soulsOnBoard} SOB
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </AnimatePresence>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
