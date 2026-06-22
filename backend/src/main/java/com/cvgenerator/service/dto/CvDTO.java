package com.cvgenerator.service.dto;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.ArrayList;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonProperty;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CvDTO {

    @Builder.Default
    private Header header = new Header();
    
    @Builder.Default
    private String templateType = "ORIGINAL";
    
    @Builder.Default
    private Skills skills = new Skills();
    
    @Builder.Default
    private List<Experience> experience = new ArrayList<>();
    
    @Builder.Default
    private List<Education> education = new ArrayList<>();
    
    @Builder.Default
    private List<Certification> certifications = new ArrayList<>();
    
    @Builder.Default
    private List<Language> languages = new ArrayList<>();

    @Data
    public static class Header {
        private String name = "";
        private String title = "";
        private String email = "";
        private String phone = "";
        private String linkedin = "";
        private String location = "";
        private String photoUrl = "";
        private boolean includePhoto = true;
    }

    @Data
    public static class Skills {
        private String languages = "";
        private String databases = "";
        private String technologies = "";
        private String testing = "";
        private String tools = "";
    }

    @Data
    public static class Experience {
        private String id;
        private String company;
        private String title;
        private String startMonth;
        private String startYear;
        private String endMonth;
        private String endYear;
        
        @JsonProperty("isCurrent")
        private boolean isCurrent;
        
        private String description;
        private List<String> tags = new ArrayList<>();
    }

    @Data
    public static class Education {
        private String id;
        private String degree;
        private String school;
        private String note;
        private List<String> tags = new ArrayList<>();
    }

    @Data
    public static class Language {
        private String id;
        private String name;
        private String level;
        private int percentage;
    }

    @Data
    public static class Certification {
        private String id;
        private String title;
        private String issuer;
        private String date;
    }
}
