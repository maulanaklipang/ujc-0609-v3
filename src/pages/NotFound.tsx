import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, FileQuestion, HelpCircle, Home, Search } from "lucide-react";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(15);

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  // Auto-redirect countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/dashboard');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  const suggestedPages = [
    { name: "Dashboard", path: "/dashboard", icon: Home, description: "Kembali ke halaman utama" },
    { name: "Siswa", path: "/siswa", icon: Search, description: "Data peserta magang" },
    { name: "Job Order", path: "/job-order", icon: FileQuestion, description: "Manajemen Job Order" },
    { name: "Pengaturan", path: "/settings", icon: HelpCircle, description: "Pengaturan sistem" },
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] p-4 sm:p-6">
      <Card className="w-full max-w-2xl border-0 shadow-lg bg-gradient-to-br from-background to-muted/30">
        <CardHeader className="text-center pb-2">
          {/* Animated 404 Icon */}
          <div className="relative mx-auto mb-6">
            <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-gradient-to-br from-destructive/10 to-destructive/5 flex items-center justify-center animate-pulse">
              <FileQuestion className="w-16 h-16 sm:w-20 sm:h-20 text-destructive/70" strokeWidth={1.5} />
            </div>
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-destructive text-destructive-foreground text-sm font-bold px-4 py-1 rounded-full shadow-md">
              404
            </div>
          </div>
          
          <CardTitle className="text-2xl sm:text-3xl font-bold text-foreground">
            Halaman Tidak Ditemukan
          </CardTitle>
          <CardDescription className="text-base sm:text-lg mt-2 text-muted-foreground">
            Maaf, halaman yang Anda cari tidak tersedia atau telah dipindahkan.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Path Info */}
          <div className="bg-muted/50 rounded-lg p-3 sm:p-4 border border-border/50">
            <p className="text-xs sm:text-sm text-muted-foreground mb-1">URL yang diminta:</p>
            <code className="text-xs sm:text-sm font-mono text-foreground bg-background px-2 py-1 rounded break-all">
              {location.pathname}
            </code>
          </div>

          {/* Auto-redirect Notice */}
          <div className="text-center py-2">
            <p className="text-sm text-muted-foreground">
              Anda akan dialihkan ke Dashboard dalam{" "}
              <span className="font-semibold text-primary">{countdown}</span> detik
            </p>
            <div className="w-full bg-muted rounded-full h-1.5 mt-2">
              <div 
                className="bg-primary h-1.5 rounded-full transition-all duration-1000 ease-linear"
                style={{ width: `${(countdown / 15) * 100}%` }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button 
              variant="default"
              size="lg"
              onClick={() => navigate('/dashboard')}
              className="gap-2"
            >
              <Home className="w-4 h-4" />
              Ke Dashboard
            </Button>
            <Button 
              variant="outline"
              size="lg"
              onClick={() => navigate(-1)}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </Button>
          </div>

          {/* Suggested Pages */}
          <div className="pt-4 border-t border-border/50">
            <h3 className="text-sm font-medium text-muted-foreground mb-3 text-center">
              Mungkin yang Anda cari:
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
              {suggestedPages.map((page) => (
                <button
                  key={page.path}
                  onClick={() => navigate(page.path)}
                  className="group flex flex-col items-center p-3 rounded-lg border border-border/50 bg-background hover:bg-accent hover:border-accent transition-all duration-200"
                >
                  <page.icon className="w-5 h-5 mb-1.5 text-muted-foreground group-hover:text-primary transition-colors" />
                  <span className="text-xs font-medium text-foreground">{page.name}</span>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Footer Help Text */}
      <p className="mt-6 text-xs sm:text-sm text-muted-foreground text-center max-w-md">
        Jika Anda yakin halaman ini seharusnya ada, silakan hubungi administrator sistem.
      </p>
    </div>
  );
};

export default NotFound;
