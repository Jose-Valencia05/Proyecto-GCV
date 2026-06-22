package com.cvgenerator.service;

import com.cvgenerator.entity.*;
import com.cvgenerator.repository.*;
import com.cvgenerator.service.dto.CvDTO;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.Arrays;
import java.time.YearMonth;
import java.util.Map;
import java.util.HashMap;

@Service
public class CvService {

    @Autowired
    private CvDraftRepository cvDraftRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmploymentRepository employmentRepository;

    @Autowired
    private AcademicFormationRepository academicFormationRepository;

    @Autowired
    private LanguageRepository languageRepository;

    @Autowired
    private CertificationRepository certificationRepository;

    @Autowired
    private SkillRepository skillRepository;

    @Autowired
    private SkillCategoryRepository skillCategoryRepository;


    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final Map<String, Integer> MONTH_MAP = new HashMap<>();
    static {
        MONTH_MAP.put("Enero", 1);
        MONTH_MAP.put("Febrero", 2);
        MONTH_MAP.put("Marzo", 3);
        MONTH_MAP.put("Abril", 4);
        MONTH_MAP.put("Mayo", 5);
        MONTH_MAP.put("Junio", 6);
        MONTH_MAP.put("Julio", 7);
        MONTH_MAP.put("Agosto", 8);
        MONTH_MAP.put("Septiembre", 9);
        MONTH_MAP.put("Octubre", 10);
        MONTH_MAP.put("Noviembre", 11);
        MONTH_MAP.put("Diciembre", 12);
    }

    @Transactional(readOnly = true)
    public CvDTO getMyCv(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));
        
        Optional<CvDraft> draftOpt = cvDraftRepository.findByUserId(user.getId());
        
        if (draftOpt.isEmpty()) {
            return new CvDTO();
        }

        CvDraft draft = draftOpt.get();
        CvDTO dto = new CvDTO();

        // Map Template Type
        if (draft.getTemplateType() != null) {
            dto.setTemplateType(draft.getTemplateType());
        } else {
            dto.setTemplateType("ORIGINAL");
        }

        // Map Header
        dto.getHeader().setName(draft.getHeaderName() != null ? draft.getHeaderName() : "");
        dto.getHeader().setTitle(draft.getHeaderTitle() != null ? draft.getHeaderTitle() : "");
        dto.getHeader().setEmail(draft.getHeaderEmail() != null ? draft.getHeaderEmail() : "");
        dto.getHeader().setPhone(draft.getHeaderPhone() != null ? draft.getHeaderPhone() : "");
        dto.getHeader().setLinkedin(draft.getHeaderLinkedin() != null ? draft.getHeaderLinkedin() : "");
        dto.getHeader().setLocation(draft.getHeaderLocation() != null ? draft.getHeaderLocation() : "");
        dto.getHeader().setPhotoUrl(draft.getHeaderPhotoUrl() != null ? draft.getHeaderPhotoUrl() : "");
        dto.getHeader().setIncludePhoto(draft.getIncludePhoto() != null ? draft.getIncludePhoto() : true);

        // Map Skills from categories
        if (draft.getSkills() != null) {
            String languages = draft.getSkills().stream().filter(s -> "Lenguajes".equals(s.getCategory().getName())).map(Skill::getName).collect(Collectors.joining(", "));
            String databases = draft.getSkills().stream().filter(s -> "Bases de Datos".equals(s.getCategory().getName())).map(Skill::getName).collect(Collectors.joining(", "));
            String technologies = draft.getSkills().stream().filter(s -> "Tecnologías & Frameworks".equals(s.getCategory().getName())).map(Skill::getName).collect(Collectors.joining(", "));
            String testing = draft.getSkills().stream().filter(s -> "Testing & QA".equals(s.getCategory().getName())).map(Skill::getName).collect(Collectors.joining(", "));
            String tools = draft.getSkills().stream().filter(s -> "Herramientas".equals(s.getCategory().getName())).map(Skill::getName).collect(Collectors.joining(", "));
            
            dto.getSkills().setLanguages(languages);
            dto.getSkills().setDatabases(databases);
            dto.getSkills().setTechnologies(technologies);
            dto.getSkills().setTesting(testing);
            dto.getSkills().setTools(tools);
        }

        // Map Experience
        if (draft.getEmployments() != null) {
            for (Employment emp : draft.getEmployments()) {
                CvDTO.Experience expDto = new CvDTO.Experience();
                expDto.setId(emp.getId() != null ? emp.getId().toString() : "");
                expDto.setCompany(emp.getCompany() != null ? emp.getCompany() : "");
                expDto.setStartMonth(emp.getStartMonth() != null ? emp.getStartMonth() : "");
                expDto.setStartYear(emp.getStartYear() != null ? emp.getStartYear() : "");
                expDto.setEndMonth(emp.getEndMonth() != null ? emp.getEndMonth() : "");
                expDto.setEndYear(emp.getEndYear() != null ? emp.getEndYear() : "");
                expDto.setCurrent(emp.getIsCurrent() != null ? emp.getIsCurrent() : false);
                expDto.setDescription(emp.getDescription() != null ? emp.getDescription() : "");
                expDto.setTitle(emp.getRole() != null ? emp.getRole() : "");
                expDto.setTags(parseList(emp.getTags()));
                dto.getExperience().add(expDto);
            }
        }

        // Map Education
        if (draft.getAcademicFormations() != null) {
            for (AcademicFormation edu : draft.getAcademicFormations()) {
                CvDTO.Education eduDto = new CvDTO.Education();
                eduDto.setId(edu.getId() != null ? edu.getId().toString() : "");
                eduDto.setDegree(edu.getDegree() != null ? edu.getDegree() : "");
                eduDto.setSchool(edu.getInstitution() != null ? edu.getInstitution() : "");
                eduDto.setNote(edu.getNote() != null ? edu.getNote() : "");
                eduDto.setTags(parseList(edu.getTags()));
                dto.getEducation().add(eduDto);
            }
        }

        // Map Languages
        if (draft.getLanguages() != null) {
            for (Language lang : draft.getLanguages()) {
                CvDTO.Language langDto = new CvDTO.Language();
                langDto.setId(lang.getId() != null ? lang.getId().toString() : "");
                langDto.setName(lang.getLanguage() != null ? lang.getLanguage() : "");
                langDto.setLevel(lang.getProficiency() != null ? lang.getProficiency() : "");
                langDto.setPercentage(lang.getPercentage() != null ? lang.getPercentage() : 0);
                dto.getLanguages().add(langDto);
            }
        }

        // Map Certifications
        if (draft.getCertifications() != null) {
            for (Certification cert : draft.getCertifications()) {
                CvDTO.Certification certDto = new CvDTO.Certification();
                certDto.setId(cert.getId() != null ? cert.getId().toString() : "");
                certDto.setTitle(cert.getTitle() != null ? cert.getTitle() : "");
                certDto.setIssuer(cert.getIssuer() != null ? cert.getIssuer() : "");
                certDto.setDate(cert.getDate() != null ? cert.getDate() : "");
                dto.getCertifications().add(certDto);
            }
        }

        return dto;
    }

    @Transactional
    public void saveMyCv(String email, CvDTO dto) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));

        CvDraft draft = cvDraftRepository.findByUserId(user.getId()).orElse(new CvDraft());
        draft.setUser(user);
        draft.setTitle(dto.getHeader().getName() + " CV");
        
        // Map Template Type
        draft.setTemplateType(dto.getTemplateType() != null ? dto.getTemplateType() : "ORIGINAL");

        // Map Header
        draft.setHeaderName(dto.getHeader().getName());
        draft.setHeaderTitle(dto.getHeader().getTitle());
        draft.setHeaderEmail(dto.getHeader().getEmail());
        draft.setHeaderPhone(dto.getHeader().getPhone());
        draft.setHeaderLinkedin(dto.getHeader().getLinkedin());
        draft.setHeaderLocation(dto.getHeader().getLocation());
        draft.setHeaderPhotoUrl(dto.getHeader().getPhotoUrl());
        draft.setIncludePhoto(dto.getHeader().isIncludePhoto());

        // Process Skills to Master Pool
        draft.getSkills().clear();
        processAndAddSkills(dto.getSkills().getLanguages(), "Lenguajes", user, draft);
        processAndAddSkills(dto.getSkills().getDatabases(), "Bases de Datos", user, draft);
        processAndAddSkills(dto.getSkills().getTechnologies(), "Tecnologías & Frameworks", user, draft);
        processAndAddSkills(dto.getSkills().getTesting(), "Testing & QA", user, draft);
        processAndAddSkills(dto.getSkills().getTools(), "Herramientas", user, draft);

        // Process Experience to Master Pool
        draft.getEmployments().clear();
        if (dto.getExperience() != null) {
            for (CvDTO.Experience expDto : dto.getExperience()) {
                validateDates(expDto.getStartMonth(), expDto.getStartYear(), expDto.getEndMonth(), expDto.getEndYear(), expDto.isCurrent());
                
                Employment emp = new Employment();
                if (expDto.getId() != null && !expDto.getId().isEmpty()) {
                    try {
                        emp = employmentRepository.findById(Long.parseLong(expDto.getId())).orElse(new Employment());
                    } catch (NumberFormatException e) {
                        // Es un ID nuevo del frontend (ej. 'exp-1'), lo tratamos como nuevo
                    }
                }
                emp.setUser(user);
                emp.setCompany(expDto.getCompany());
                emp.setRole(expDto.getTitle());
                emp.setStartMonth(expDto.getStartMonth());
                emp.setStartYear(expDto.getStartYear());
                emp.setEndMonth(expDto.getEndMonth());
                emp.setEndYear(expDto.getEndYear());
                emp.setIsCurrent(expDto.isCurrent());
                emp.setDescription(expDto.getDescription());
                emp.setTags(toJsonString(expDto.getTags()));
                employmentRepository.save(emp);
                draft.getEmployments().add(emp);
            }
        }

        // Process Education to Master Pool
        draft.getAcademicFormations().clear();
        if (dto.getEducation() != null) {
            for (CvDTO.Education eduDto : dto.getEducation()) {
                AcademicFormation edu = new AcademicFormation();
                if (eduDto.getId() != null && !eduDto.getId().isEmpty()) {
                    try {
                        edu = academicFormationRepository.findById(Long.parseLong(eduDto.getId())).orElse(new AcademicFormation());
                    } catch (NumberFormatException e) {
                        // Es un ID nuevo
                    }
                }
                edu.setUser(user);
                edu.setDegree(eduDto.getDegree());
                edu.setInstitution(eduDto.getSchool());
                edu.setNote(eduDto.getNote());
                edu.setTags(toJsonString(eduDto.getTags()));
                academicFormationRepository.save(edu);
                draft.getAcademicFormations().add(edu);
            }
        }

        // Process Languages to Master Pool
        draft.getLanguages().clear();
        if (dto.getLanguages() != null) {
            for (CvDTO.Language langDto : dto.getLanguages()) {
                Language lang = new Language();
                if (langDto.getId() != null && !langDto.getId().isEmpty()) {
                    try {
                        lang = languageRepository.findById(Long.parseLong(langDto.getId())).orElse(new Language());
                    } catch (NumberFormatException e) {
                        // Es un ID nuevo
                    }
                }
                lang.setUser(user);
                lang.setLanguage(langDto.getName());
                lang.setProficiency(langDto.getLevel());
                lang.setPercentage(langDto.getPercentage());
                languageRepository.save(lang);
                draft.getLanguages().add(lang);
            }
        }

        // Process Certifications to Master Pool
        draft.getCertifications().clear();
        if (dto.getCertifications() != null) {
            for (CvDTO.Certification certDto : dto.getCertifications()) {
                Certification cert = new Certification();
                if (certDto.getId() != null && !certDto.getId().isEmpty()) {
                    try {
                        cert = certificationRepository.findById(Long.parseLong(certDto.getId())).orElse(new Certification());
                    } catch (NumberFormatException e) {
                        // Es un ID nuevo
                    }
                }
                cert.setUser(user);
                cert.setTitle(certDto.getTitle());
                cert.setIssuer(certDto.getIssuer());
                cert.setDate(certDto.getDate());
                certificationRepository.save(cert);
                draft.getCertifications().add(cert);
            }
        }

        cvDraftRepository.save(draft);
    }

    private void processAndAddSkills(String skillsStr, String categoryName, User user, CvDraft draft) {
        if (skillsStr == null || skillsStr.trim().isEmpty()) return;
        
        SkillCategory category = skillCategoryRepository.findByName(categoryName).orElse(null);
        if (category == null) return;

        List<String> skillNames = Arrays.stream(skillsStr.split(","))
            .map(String::trim)
            .filter(s -> !s.isEmpty())
            .collect(Collectors.toList());

        for (String name : skillNames) {
            Skill skill = skillRepository.findByNameAndUserIdAndCategoryId(name, user.getId(), category.getId())
                .orElseGet(() -> {
                    Skill newSkill = new Skill();
                    newSkill.setName(name);
                    newSkill.setUser(user);
                    newSkill.setCategory(category);
                    return skillRepository.save(newSkill);
                });
            draft.getSkills().add(skill);
        }
    }

    private List<String> parseList(String json) {
        if (json == null || json.trim().isEmpty()) {
            return new ArrayList<>();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (JsonProcessingException e) {
            return new ArrayList<>();
        }
    }

    private String toJsonString(List<String> list) {
        if (list == null) return "[]";
        try {
            return objectMapper.writeValueAsString(list);
        } catch (JsonProcessingException e) {
            return "[]";
        }
    }

    private void validateDates(String startMonth, String startYear, String endMonth, String endYear, boolean isCurrent) {
        if (isCurrent) return;

        try {
            if (startMonth == null || startMonth.isEmpty() || startYear == null || startYear.isEmpty() ||
                endMonth == null || endMonth.isEmpty() || endYear == null || endYear.isEmpty()) {
                return; // Skip validation if fields are incomplete
            }

            Integer sMonth = MONTH_MAP.get(startMonth);
            Integer eMonth = MONTH_MAP.get(endMonth);

            if (sMonth != null && eMonth != null) {
                YearMonth startDate = YearMonth.of(Integer.parseInt(startYear), sMonth);
                YearMonth endDate = YearMonth.of(Integer.parseInt(endYear), eMonth);

                if (endDate.isBefore(startDate)) {
                    throw new IllegalArgumentException("Invalid chronological dates: End date cannot be before Start date");
                }
            }
        } catch (NumberFormatException e) {
            // Ignored if year is not a valid number
        }
    }
}
