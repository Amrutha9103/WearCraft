package com.wearcraft.backend.config;

import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.nio.file.Path;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.event.EventListener;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Shows the website from this backend too, so a phone on the same Wi-Fi, or a friend with a link, needs only one address.
 * Live Server on port 5500 still works on the computer.
 */
@Configuration
public class WebsiteConfig implements WebMvcConfigurer {

    /** The files of the website that everybody may open. */
    static final String[] WEBSITE_FILES = {"/*.html", "/css/**", "/js/**", "/images/**"};

    private static final Logger log = LoggerFactory.getLogger(WebsiteConfig.class);

    private final Path website;
    private final int port;

    /** The website folder is next to the backend folder: C:\WearCraft\WearCraft-Website. */
    public WebsiteConfig(@Value("${wearcraft.website-folder:../WearCraft-Website}") String folder,
            @Value("${server.port:8080}") int port) {
        this.website = Path.of(folder).toAbsolutePath().normalize();
        this.port = port;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String folder = website.toUri().toString();
        registry.addResourceHandler("/*.html").addResourceLocations(withSlash(folder));
        registry.addResourceHandler("/css/**").addResourceLocations(withSlash(folder) + "css/");
        registry.addResourceHandler("/js/**").addResourceLocations(withSlash(folder) + "js/");
        registry.addResourceHandler("/images/**").addResourceLocations(withSlash(folder) + "images/");
    }

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addViewController("/").setViewName("forward:/index.html");
    }

    /** Writes the address for the phone in the Eclipse console. */
    @EventListener(ApplicationReadyEvent.class)
    public void showPhoneAddress() {
        if (!Files.exists(website.resolve("index.html"))) {
            log.warn("The website was not found in {}, so it cannot be opened on a phone.", website);
            return;
        }
        log.info("""


            ==================================================
              Open WearCraft on your phone (same Wi-Fi):
              http://{}:{}
            ==================================================
            """, wifiAddress(), port);
    }

    /** The address of this computer in the home network. No message is sent; the computer only picks its Wi-Fi address. */
    private static String wifiAddress() {
        try (DatagramSocket socket = new DatagramSocket()) {
            socket.connect(new InetSocketAddress(InetAddress.getByName("192.0.2.1"), 9));
            return socket.getLocalAddress().getHostAddress();
        } catch (Exception e) {
            return "(not connected to Wi-Fi)";
        }
    }

    private static String withSlash(String folder) {
        return folder.endsWith("/") ? folder : folder + "/";
    }
}
