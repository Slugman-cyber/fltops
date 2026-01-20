import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, useState } from "react";
import { insertFlightSchema, type InsertFlight } from "@shared/schema";
import { useCreateFlight } from "@/hooks/use-flights";
import { Header } from "@/components/Header";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Plane, Calendar, User, Phone, Users, ArrowRight, Loader2, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

const STORAGE_KEY = "wickenby_pilot_details";

// Schema refinement for client-side validation logic
const formSchema = z.object({
  pilotName: z.string().min(1, "Name is required"),
  pilotPhone: z.string().min(1, "Phone is required"),
  aircraftReg: z.string().min(1, "Registration is required"),
  flightType: z.string(),
  soulsOnBoard: z.coerce.number().min(1, "At least 1 soul required"),
  departureDate: z.string(),
  departureTimeStr: z.string().regex(/^([01]\d|2[0-3])[0-5]\d$/, "Time must be HHMM format (e.g. 1000)"),
  arrivalDate: z.string(),
  arrivalTimeStr: z.string().regex(/^([01]\d|2[0-3])[0-5]\d$/, "Time must be HHMM format (e.g. 1430)"),
  destination: z.string().min(1, "Destination is required"),
  status: z.string().default("Scheduled"),
});

type FormValues = z.infer<typeof formSchema>;

export default function Home() {
  const [, setLocation] = useLocation();
  const createFlight = useCreateFlight();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pilotName: "",
      pilotPhone: "",
      aircraftReg: "",
      flightType: "Local",
      soulsOnBoard: 1,
      status: "Scheduled",
      departureDate: format(new Date(), "yyyy-MM-dd"),
      departureTimeStr: format(new Date(), "HHmm"),
      arrivalDate: format(new Date(), "yyyy-MM-dd"),
      arrivalTimeStr: format(new Date(Date.now() + 3600000), "HHmm"),
      destination: "Wickenby",
    },
  });

  // Load saved details on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const details = JSON.parse(saved);
        if (details.pilotName) form.setValue("pilotName", details.pilotName);
        if (details.pilotPhone) form.setValue("pilotPhone", details.pilotPhone);
        if (details.aircraftReg) form.setValue("aircraftReg", details.aircraftReg);
      } catch (e) {
        console.error("Failed to load saved details", e);
      }
    }
  }, [form]);

  const [isSuccess, setIsSuccess] = useState(false);

  const onSubmit = (data: FormValues) => {
    // Combine date and time
    const depHH = data.departureTimeStr.substring(0, 2);
    const depMM = data.departureTimeStr.substring(2, 4);
    const arrHH = data.arrivalTimeStr.substring(0, 2);
    const arrMM = data.arrivalTimeStr.substring(2, 4);

    const departureTime = new Date(`${data.departureDate}T${depHH}:${depMM}:00`).toISOString();
    const arrivalTime = new Date(`${data.arrivalDate}T${arrHH}:${arrMM}:00`).toISOString();

    // Save details for next time
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      pilotName: data.pilotName,
      pilotPhone: data.pilotPhone,
      aircraftReg: data.aircraftReg,
    }));

    const flightData = {
      pilotName: data.pilotName,
      pilotPhone: data.pilotPhone,
      aircraftReg: data.aircraftReg,
      flightType: data.flightType,
      soulsOnBoard: data.soulsOnBoard,
      departureTime,
      arrivalTime,
      destination: data.destination,
      status: data.status,
    };

    createFlight.mutate(flightData as any, {
      onSuccess: () => {
        setIsSuccess(true);
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="flex-1 max-w-3xl mx-auto w-full p-4 md:p-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          {isSuccess ? (
            <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden p-8 text-center space-y-6">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Flight Filed Successfully</h3>
                <p className="text-slate-500">Your flight notification has been sent to operations.</p>
              </div>
              <div className="flex flex-col gap-3 pt-4">
                <Button 
                  className="w-full h-12 text-lg font-bold"
                  onClick={() => setIsSuccess(false)}
                >
                  File Another Flight
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full h-12 text-red-600 border-red-100 hover:bg-red-50 hover:text-red-700 font-bold"
                  onClick={() => {
                    // Logic for pilots to see their active flights could go here
                    // For now, redirect to home or show a message
                    setIsSuccess(false);
                    form.reset();
                  }}
                >
                  Cancel Notification
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center space-y-2 mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-slate-900">Wickenby Aerodrome</h1>
                <p className="text-slate-500 text-lg">Flight Notification [Home Based Aircraft]</p>
              </div>

              <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400" />
                
                <div className="p-6 md:p-8">
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                      {/* ... rest of the form ... */}
                  
                  {/* Section: Pilot Info */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <User className="w-4 h-4" /> Pilot Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="pilotName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Pilot Name</FormLabel>
                            <FormControl>
                              <Input placeholder="" className="h-12 text-lg" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="pilotPhone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Phone className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
                                <Input placeholder="07123 456789" className="pl-10 h-12 text-lg font-mono" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div className="h-px bg-slate-100" />

                  {/* Section: Aircraft Info */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <Plane className="w-4 h-4" /> Aircraft Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="aircraftReg"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Aircraft Registration</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="G-ABCD" 
                                className="h-12 text-lg font-mono uppercase placeholder:normal-case" 
                                {...field} 
                                onChange={e => field.onChange(e.target.value.toUpperCase())}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="flightType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Flight Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="h-12 text-lg">
                                  <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Local">Local</SelectItem>
                                <SelectItem value="Land Away">Land Away</SelectItem>
                                <SelectItem value="Cross Country">Cross Country</SelectItem>
                                <SelectItem value="Training">Training</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="soulsOnBoard"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Souls (SOB)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Users className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
                                <Input type="number" min="1" className="pl-10 h-12 text-lg font-mono" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div className="h-px bg-slate-100" />

                  {/* Section: Timing */}
                  <div className="space-y-6">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <Calendar className="w-4 h-4" /> Flight Schedule
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="departureDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Departure Date (ETD)</FormLabel>
                              <FormControl>
                                <Input type="date" className="h-12 text-lg font-mono" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="departureTimeStr"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Departure Time (HHMM)</FormLabel>
                              <FormControl>
                                <Input placeholder="1000" className="h-12 text-lg font-mono" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="destination"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Destination</FormLabel>
                              <FormControl>
                                <Input placeholder="Wickenby" className="h-12 text-lg" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="arrivalDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Arrival Date (ETA)</FormLabel>
                              <FormControl>
                                <Input type="date" className="h-12 text-lg font-mono" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="arrivalTimeStr"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Arrival Time (HHMM)</FormLabel>
                              <FormControl>
                                <Input placeholder="1430" className="h-12 text-lg font-mono" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4">
                    <Button 
                      type="submit" 
                      className="w-full h-14 text-lg font-bold bg-primary hover:bg-blue-800 shadow-xl shadow-blue-900/10 transition-all rounded-xl"
                      disabled={createFlight.isPending}
                    >
                      {createFlight.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Filing Plan...
                        </>
                      ) : (
                        <>
                          Submit Details <ArrowRight className="ml-2 h-5 w-5" />
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          </div>
        </>
      )}
    </motion.div>
  </main>
</div>
);
}
