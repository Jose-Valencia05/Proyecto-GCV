package com.cvgenerator.service;

import com.cvgenerator.entity.AcademicFormation;
import com.cvgenerator.entity.Certification;
import com.cvgenerator.entity.CvDraft;
import com.cvgenerator.entity.Employment;
import com.cvgenerator.entity.Language;
import com.cvgenerator.entity.Skill;
import com.cvgenerator.service.dto.CvDTO;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
class CvDraftMapper {
    static final String LANGUAGES = "Lenguajes";
    static final String DATABASES = "Bases de Datos";
    static final String TECHNOLOGIES = "Tecnologías & Frameworks";
    static final String TESTING = "Testing & QA";
    static final String TOOLS = "Herramientas";
    private static final String DEFAULT_TEMPLATE = "ORIGINAL";
    private static final TypeReference<List<String>> TAG_LIST = new TypeReference<>() {};
    private static final TypeReference<List<CvDTO.SkillGroup>> SKILL_GROUPS = new TypeReference<>() {};

    private final ObjectMapper objectMapper;

    CvDTO toDto(CvDraft draft) {
        CvDTO dto = new CvDTO();
        Long ownerId = draft.getUser().getId();
        dto.setTemplateType(draft.getTemplateType() == null ? DEFAULT_TEMPLATE : draft.getTemplateType());
        dto.setHeader(toHeader(draft));
        dto.setSkills(toSkills(draft.getSkills(), ownerId));
        dto.setSkillGroups(readSkillGroups(draft.getSkillGroups()));
        dto.setExperience(draft.getEmployments().stream()
                .filter(item -> ownerId.equals(item.getUser().getId())).map(this::toExperience).toList());
        dto.setEducation(draft.getAcademicFormations().stream()
                .filter(item -> ownerId.equals(item.getUser().getId())).map(this::toEducation).toList());
        dto.setLanguages(draft.getLanguages().stream()
                .filter(item -> ownerId.equals(item.getUser().getId())).map(this::toLanguage).toList());
        dto.setCertifications(draft.getCertifications().stream()
                .filter(item -> ownerId.equals(item.getUser().getId())).map(this::toCertification).toList());
        return dto;
    }

    void updateDetails(CvDraft draft, CvDTO dto) {
        CvDTO.Header header = dto.getHeader();
        draft.setTitle(text(header.getName()) + " CV");
        draft.setTemplateType(dto.getTemplateType() == null ? DEFAULT_TEMPLATE : dto.getTemplateType());
        draft.setHeaderName(header.getName());
        draft.setHeaderTitle(header.getTitle());
        draft.setHeaderEmail(header.getEmail());
        draft.setHeaderPhone(header.getPhone());
        draft.setHeaderLinkedin(header.getLinkedin());
        if (header.getGitUrl() != null) draft.setHeaderGitUrl(header.getGitUrl());
        draft.setHeaderLocation(header.getLocation());
        draft.setHeaderPhotoUrl(header.getPhotoUrl());
        draft.setIncludePhoto(header.isIncludePhoto());
        if (dto.getSkillGroups() != null) {
            draft.setSkillGroups(writeSkillGroups(dto.getSkillGroups()));
        }
    }

    private String writeSkillGroups(List<CvDTO.SkillGroup> groups) {
        var ids = new java.util.HashSet<String>();
        for (var group : groups) {
            if (group == null || group.id() == null || group.id().isBlank() || !ids.add(group.id())) {
                throw new IllegalArgumentException("Los grupos de habilidades deben tener identificadores distintos");
            }
        }
        try {
            return objectMapper.writeValueAsString(groups);
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException("Los grupos de habilidades no son válidos", e);
        }
    }

    private List<CvDTO.SkillGroup> readSkillGroups(String json) {
        if (json == null) return null;
        try {
            return objectMapper.readValue(json, SKILL_GROUPS);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("No se pudieron leer los grupos de habilidades guardados", e);
        }
    }

    String writeTags(List<String> tags) {
        try {
            return objectMapper.writeValueAsString(tags == null ? List.of() : tags);
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException("Las etiquetas del elemento no son válidas", e);
        }
    }

    private CvDTO.Header toHeader(CvDraft draft) {
        CvDTO.Header header = new CvDTO.Header();
        header.setName(text(draft.getHeaderName()));
        header.setTitle(text(draft.getHeaderTitle()));
        header.setEmail(text(draft.getHeaderEmail()));
        header.setPhone(text(draft.getHeaderPhone()));
        header.setLinkedin(text(draft.getHeaderLinkedin()));
        header.setGitUrl(text(draft.getHeaderGitUrl()));
        header.setLocation(text(draft.getHeaderLocation()));
        header.setPhotoUrl(text(draft.getHeaderPhotoUrl()));
        header.setIncludePhoto(!Boolean.FALSE.equals(draft.getIncludePhoto()));
        return header;
    }

    private CvDTO.Skills toSkills(List<Skill> skills, Long ownerId) {
        Map<String, String> byCategory = skills.stream()
                .filter(skill -> ownerId.equals(skill.getUser().getId()))
                .collect(Collectors.groupingBy(skill -> skill.getCategory().getName(),
                        Collectors.mapping(Skill::getName, Collectors.joining(", "))));
        CvDTO.Skills dto = new CvDTO.Skills();
        dto.setLanguages(byCategory.getOrDefault(LANGUAGES, ""));
        dto.setDatabases(byCategory.getOrDefault(DATABASES, ""));
        dto.setTechnologies(byCategory.getOrDefault(TECHNOLOGIES, ""));
        dto.setTesting(byCategory.getOrDefault(TESTING, ""));
        dto.setTools(byCategory.getOrDefault(TOOLS, ""));
        return dto;
    }

    private CvDTO.Experience toExperience(Employment employment) {
        CvDTO.Experience dto = new CvDTO.Experience();
        dto.setId(employment.getId().toString());
        dto.setCompany(text(employment.getCompany()));
        dto.setTitle(text(employment.getRole()));
        dto.setStartMonth(text(employment.getStartMonth()));
        dto.setStartYear(text(employment.getStartYear()));
        dto.setEndMonth(text(employment.getEndMonth()));
        dto.setEndYear(text(employment.getEndYear()));
        dto.setCurrent(Boolean.TRUE.equals(employment.getIsCurrent()));
        dto.setDescription(text(employment.getDescription()));
        dto.setTags(readTags(employment.getTags()));
        return dto;
    }

    private CvDTO.Education toEducation(AcademicFormation formation) {
        CvDTO.Education dto = new CvDTO.Education();
        dto.setId(formation.getId().toString());
        dto.setSchool(text(formation.getInstitution()));
        dto.setDegree(text(formation.getDegree()));
        dto.setNote(text(formation.getNote()));
        dto.setStartMonth(text(formation.getStartMonth()));
        dto.setStartYear(text(formation.getStartYear()));
        dto.setEndMonth(text(formation.getEndMonth()));
        dto.setEndYear(text(formation.getEndYear()));
        dto.setStatus(text(formation.getStatus()));
        dto.setIncludeInCv(formation.isIncludeInCv());
        dto.setTags(readTags(formation.getTags()));
        return dto;
    }

    private CvDTO.Language toLanguage(Language language) {
        CvDTO.Language dto = new CvDTO.Language();
        dto.setId(language.getId().toString());
        dto.setName(text(language.getLanguage()));
        dto.setLevel(text(language.getProficiency()));
        dto.setPercentage(language.getPercentage() == null ? 0 : language.getPercentage());
        return dto;
    }

    private CvDTO.Certification toCertification(Certification certification) {
        CvDTO.Certification dto = new CvDTO.Certification();
        dto.setId(certification.getId().toString());
        dto.setTitle(text(certification.getTitle()));
        dto.setIssuer(text(certification.getIssuer()));
        dto.setDate(text(certification.getDate()));
        dto.setIncludeInCv(certification.isIncludeInCv());
        return dto;
    }

    private List<String> readTags(String json) {
        if (json == null || json.isBlank()) {
            return List.of();
        }
        try {
            List<String> tags = objectMapper.readValue(json, TAG_LIST);
            return tags == null ? List.of() : tags;
        } catch (JsonProcessingException e) {
            return List.of();
        }
    }

    static String text(String value) {
        return value == null ? "" : value;
    }
}
