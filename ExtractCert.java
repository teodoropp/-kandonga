import java.util.jar.*;
import java.io.*;
import java.security.cert.*;
import java.util.*;

public class ExtractCert {
    public static void main(String[] args) throws Exception {
        JarFile jar = new JarFile(args[0]);
        Enumeration<JarEntry> entries = jar.entries();
        Certificate targetCert = null;
        while (entries.hasMoreElements()) {
            JarEntry entry = entries.nextElement();
            if (entry.isDirectory()) continue;
            try (InputStream is = jar.getInputStream(entry)) {
                byte[] buf = new byte[8192];
                while (is.read(buf) != -1) {}
            }
            Certificate[] certs = entry.getCertificates();
            if (certs != null && certs.length > 0) {
                targetCert = certs[0];
                break;
            }
        }
        jar.close();
        if (targetCert == null) {
            System.err.println("No cert found via entries!");
            System.exit(1);
        }
        
        Base64.Encoder encoder = Base64.getMimeEncoder(64, new byte[]{'\n'});
        String encoded = encoder.encodeToString(targetCert.getEncoded());
        String pem = "-----BEGIN CERTIFICATE-----\n" + encoded + "\n-----END CERTIFICATE-----\n";
        
        File out = new File(args[1]);
        try (FileWriter fw = new FileWriter(out)) {
            fw.write(pem);
        }
        System.out.println("Extracted cert to " + out.getAbsolutePath());
    }
}
