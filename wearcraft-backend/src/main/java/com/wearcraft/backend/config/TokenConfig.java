package com.wearcraft.backend.config;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.security.SecureRandom;
import java.util.Base64;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

import com.nimbusds.jose.jwk.source.ImmutableSecret;

/**
 * The secret key that signs login tokens.
 * It is made once, on the first start, and saved in wearcraft-login.key in the project folder.
 * Never share that file or put it on GitHub.
 */
@Configuration
public class TokenConfig {

    private static final Path KEY_FILE = Path.of("wearcraft-login.key");

    @Bean
    public SecretKey tokenKey() throws IOException {
        if (Files.notExists(KEY_FILE)) {
            byte[] random = new byte[32];
            new SecureRandom().nextBytes(random);
            Files.writeString(KEY_FILE, Base64.getEncoder().encodeToString(random), StandardOpenOption.CREATE_NEW);
        }
        byte[] key = Base64.getDecoder().decode(Files.readString(KEY_FILE).trim());
        return new SecretKeySpec(key, "HmacSHA256");
    }

    @Bean
    public JwtEncoder jwtEncoder(SecretKey tokenKey) {
        return new NimbusJwtEncoder(new ImmutableSecret<>(tokenKey));
    }

    @Bean
    public JwtDecoder jwtDecoder(SecretKey tokenKey) {
        return NimbusJwtDecoder.withSecretKey(tokenKey).macAlgorithm(MacAlgorithm.HS256).build();
    }
}
