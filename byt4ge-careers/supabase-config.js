// Supabase Configuration and Initialization
const supabaseUrl = 'https://fltffmycgxtlwbthbqmx.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZsdGZmbXljZ3h0bHdidGhicW14Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE5MzA0MjQsImV4cCI6MjA4NzUwNjQyNH0.rFEqaUs-YT4uPgGi09RYoJLrtbV14Z2n0TZX1J05hvg';
// Initialize the Supabase client
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

// Make it globally accessible as 'supabase'
window.supabase = supabaseClient;

// Diagnostic Self-Test (Runs on load)
(async () => {
    console.log('%c[Supabase] Initializing connectivity self-test...', 'color: #764ba2; font-weight: bold;');

    // Check if running via file://
    if (window.location.protocol === 'file:') {
        console.error('%c[ERROR] Direct File Access Detected!', 'color: #ff4d4d; font-weight: bold;');
        console.warn('Modern browsers block network requests from "file://" origins for security (CORS).');
        console.info('Please run the project using a local web server (e.g., VS Code Live Server, python -m http.server, or npx serve).');
        return;
    }

    try {
        const { data, error } = await supabaseClient.from('jobs').select('count', { count: 'exact', head: true });
        if (error) throw error;
        console.log('%c[SUCCESS] Connected to Supabase project.', 'color: #2ecc71; font-weight: bold;');
    } catch (err) {
        console.error('%c[ERROR] Could not connect to Supabase backend.', 'color: #ff4d4d; font-weight: bold;');
        console.info('Check if your project is "Paused" in the Supabase Dashboard or if an ad-blocker is blocking "supabase.co".');
    }
})();
