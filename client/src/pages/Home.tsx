import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect } from "react";
import { insertFlightSchema, type InsertFlight } from "@shared/schema";
import { useCreateFlight } from "@/hooks/use-flights";
import { Header } from "@/components/Header";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Plane, Calendar, User, Phone, Users, ArrowRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

const STORAGE_KEY = "wickenby_pilot_details";

// Schema refinement for client-side validation logic
// We need to handle datetime inputs which return strings
const formSchema = insertFlightSchema.extend({
  departureTime: z.string().transform(str => new Date(str)),
  arrivalTime: z.string().transform(str => new Date(str)),
  soulsOnBoard: z.coerce.number().min(1, "At least 1 soul required"),
});

type FormValues = z.input<typeof formSchema>;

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
      // Set defaults for datetime inputs to current time string format YYYY-MM-DDThh:mm
      departureTime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
      arrivalTime: format(new Date(Date.now() + 3600000), "yyyy-MM-dd'T'HH:mm"), // +1 hour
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

  const onSubmit = (data: FormValues) => {
    // Save details for next time
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      pilotName: data.pilotName,
      pilotPhone: data.pilotPhone,
      aircraftReg: data.aircraftReg,
    }));

    createFlight.mutate(data as any, {
      onSuccess: () => {
        setLocation("/ops");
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
          <div className="text-center space-y-2 mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900">Wickenby Aerodrome Booking Out</h1>
          </div>

          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400" />
            
            <div className="p-6 md:p-8">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                  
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
                              <Input placeholder="Capt. John Doe" className="h-12 text-lg" {...field} />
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
                                <Input placeholder="+1 (555) 000-0000" className="pl-10 h-12 text-lg font-mono" {...field} />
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
                            <FormLabel>Tail Number</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="N123AB" 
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
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <Calendar className="w-4 h-4" /> Flight Schedule
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="departureTime"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Estimated Departure (ETD)</FormLabel>
                            <FormControl>
                              <Input type="datetime-local" className="h-12 text-lg font-mono" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="arrivalTime"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Estimated Arrival (ETA)</FormLabel>
                            <FormControl>
                              <Input type="datetime-local" className="h-12 text-lg font-mono" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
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
        </motion.div>
      </main>
    </div>
  );
}
