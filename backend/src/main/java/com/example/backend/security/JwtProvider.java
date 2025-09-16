package com.example.backend.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;

@Component
public class JwtProvider {

    private Key key;

    @Value("${jwt.secret:defaultSecretKeyThatIsLongEnough123!}")
    private String jwtSecret;

    @Value("${jwt.expiration-ms:3600000}")
    private long expirationMs;

    @PostConstruct
    public void init() {
        // Ensure secret key is long enough for HS512
        if (jwtSecret.length() < 64) {
            jwtSecret += "0123456789012345678901234567890123456789012345678901234567890123";
        }
        key = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
        System.out.println("JWT Secret Key initialized. Length: " + jwtSecret.length()); // check JWT Secret key
    }

    public String generateToken(org.springframework.security.core.Authentication authentication) {
        org.springframework.security.core.userdetails.User user =
                (org.springframework.security.core.userdetails.User) authentication.getPrincipal();

        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);

        String roles = String.join(",", user.getAuthorities().stream()
                .map(a -> a.getAuthority()) // Keep ROLE_ prefix
                .toList());

        String token = Jwts.builder()
                .setSubject(user.getUsername())
                .claim("roles", roles)
                .setIssuedAt(now)
                .setExpiration(expiry)
                .signWith(key, SignatureAlgorithm.HS512)
                .compact();

        System.out.println("Generated JWT for " + user.getUsername() + " : " + token);
        return token;
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token);
            return true;
        } catch (JwtException | IllegalArgumentException ex) {
            System.out.println("JWT validation failed: " + ex.getMessage());
            return false;
        }
    }

    public Claims getClaimsFromToken(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(key)
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
        } catch (JwtException | IllegalArgumentException ex) {
            System.out.println("Cannot parse JWT claims: " + ex.getMessage());
            return null;
        }
    }

    public String getUsernameFromToken(String token) {
        Claims claims = getClaimsFromToken(token);
        return claims != null ? claims.getSubject() : null;
    }

    public String getRolesFromToken(String token) {
        Claims claims = getClaimsFromToken(token);
        if (claims == null) return "";
        Object roles = claims.get("roles");
        return roles != null ? roles.toString() : "";
    }
}
