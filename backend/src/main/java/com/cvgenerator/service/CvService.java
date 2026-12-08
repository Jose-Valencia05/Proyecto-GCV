package com.cvgenerator.service;

import com.cvgenerator.entity.AcademicFormation;
import com.cvgenerator.entity.Certification;
import com.cvgenerator.entity.CvDraft;
import com.cvgenerator.entity.Employment;
import com.cvgenerator.entity.Language;
import com.cvgenerator.entity.Skill;
import com.cvgenerator.entity.SkillCategory;
import com.cvgenerator.entity.User;
import com.cvgenerator.repository.AcademicFormationRepository;
import com.cvgenerator.repository.CertificationRepository;
import com.cvgenerator.repository.CvDraftRepository;
import com.cvgenerator.repository.EmploymentRepository;
import com.cvgenerator.repository.LanguageRepository;
import com.cvgenerator.repository.SkillCategoryRepository;
import com.cvgenerator.repository.SkillRepository;
import com.cvgenerator.repository.UserRepository;
import com.cvgenerator.service.dto.CvDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.function.Function;
import java.util.function.Supplier;

@Service
@RequiredArgsConstructor
public class CvService {
    private static final List<String> MONTHS = List.of(
            "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
            "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre");

    private final CvDraftRepository cvDraftRepository;
    private final UserRepository userRepository;
    private final EmploymentRepository employmentRepository;
    private final AcademicFormationRepository academicFormationRepository;
    private final LanguageRepository languageRepository;
    private final CertificationRepository certificationRepository;
    private final SkillRepository skillRepository;
    private final SkillCategoryRepository skillCategoryRepository;
    private final CvDraftMapper mapper;

    @Transactional(readOnly = true)
    public CvDTO getMyCv(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("No se encontró la cuenta"));
        return cvDraftRepository.findByUserId(user.getId())
                .map(mapper::toDto)
                .orElseGet(() -> {
                    CvDTO blank = new CvDTO();
                    blank.getHeader().setName(CvDraftMapper.text(user.getFullName()));
                    blank.getHeader().setEmail(user.getEmail());
                    return blank;
                });
    }

    @Transactional
    public CvDTO saveMyCv(String email, CvDTO dto) {
        if (dto.getHeader() == null || (dto.getSkills() == null && dto.getSkillGroups() == null)) {
            throw new IllegalArgumentException("Se requieren el encabezado y las habilidades");
        }

        // The account already exists when its first draft is saved.
        User user = userRepository.findByEmailForUpdate(email)
                .orElseThrow(() -> new IllegalArgumentException("No se encontró la cuenta"));
        CvDraft draft = cvDraftRepository.findByUserId(user.getId()).orElseGet(CvDraft::new);
        draft.setUser(user);
        mapper.updateDetails(draft, dto);
        if (dto.getSkillGroups() == null) replaceSkills(draft, dto.getSkills(), user);
        replaceItems(draft.getEmployments(), dto.getExperience(), entry -> saveEmployment(entry, user));
        replaceItems(draft.getAcademicFormations(), dto.getEducation(), entry -> saveEducation(entry, user));
        replaceItems(draft.getLanguages(), dto.getLanguages(), entry -> saveLanguage(entry, user));
        replaceItems(draft.getCertifications(), dto.getCertifications(), entry -> saveCertification(entry, user));
        return mapper.toDto(cvDraftRepository.save(draft));
    }

    private Employment saveEmployment(CvDTO.Experience entry, User user) {
        Employment employment = findOrCreate(entry.getId(), "exp-",
                id -> employmentRepository.findByIdAndUserId(id, user.getId()), Employment::new);
        validateDates(entry, employment);
        employment.setUser(user);
        employment.setCompany(CvDraftMapper.text(entry.getCompany()));
        employment.setRole(CvDraftMapper.text(entry.getTitle()));
        employment.setStartMonth(entry.getStartMonth());
        employment.setStartYear(entry.getStartYear());
        employment.setEndMonth(entry.getEndMonth());
        employment.setEndYear(entry.getEndYear());
        employment.setIsCurrent(entry.isCurrent());
        employment.setDescription(entry.getDescription());
        employment.setTags(mapper.writeTags(entry.getTags()));
        return employmentRepository.save(employment);
    }

    private AcademicFormation saveEducation(CvDTO.Education entry, User user) {
        AcademicFormation formation = findOrCreate(entry.getId(), "edu-",
                id -> academicFormationRepository.findByIdAndUserId(id, user.getId()), AcademicFormation::new);
        formation.setUser(user);
        formation.setDegree(CvDraftMapper.text(entry.getDegree()));
        formation.setInstitution(CvDraftMapper.text(entry.getSchool()));
        if (entry.getStatus() != null || entry.getStartYear() != null || entry.getStartMonth() != null
                || entry.getEndYear() != null || entry.getEndMonth() != null) {
            String status = CvDraftMapper.text(entry.getStatus());
            if (!List.of("", "CURRENT", "COMPLETED", "PAUSED").contains(status)) {
                throw new IllegalArgumentException("Selecciona un estado válido para la formación académica");
            }
            if (formation.getId() == null || !status.equals(CvDraftMapper.text(formation.getStatus()))
                    || !CvDraftMapper.text(entry.getStartMonth()).equals(CvDraftMapper.text(formation.getStartMonth()))
                    || !CvDraftMapper.text(entry.getStartYear()).equals(CvDraftMapper.text(formation.getStartYear()))
                    || !CvDraftMapper.text(entry.getEndMonth()).equals(CvDraftMapper.text(formation.getEndMonth()))
                    || !CvDraftMapper.text(entry.getEndYear()).equals(CvDraftMapper.text(formation.getEndYear()))) {
                validatePeriod(entry.getStartMonth(), entry.getStartYear(), entry.getEndMonth(), entry.getEndYear(),
                        "CURRENT".equals(status) || "PAUSED".equals(status));
            }
            formation.setStartMonth(entry.getStartMonth());
            formation.setStartYear(entry.getStartYear());
            formation.setEndMonth(entry.getEndMonth());
            formation.setEndYear(entry.getEndYear());
            formation.setStatus(status);
        }
        if (entry.getIncludeInCv() != null) formation.setIncludeInCv(entry.getIncludeInCv());
        formation.setNote(entry.getNote());
        formation.setTags(mapper.writeTags(entry.getTags()));
        return academicFormationRepository.save(formation);
    }

    private Language saveLanguage(CvDTO.Language entry, User user) {
        Language language = findOrCreate(entry.getId(), "lang-",
                id -> languageRepository.findByIdAndUserId(id, user.getId()), Language::new);
        language.setUser(user);
        language.setLanguage(CvDraftMapper.text(entry.getName()));
        language.setProficiency(entry.getLevel());
        language.setPercentage(entry.getPercentage());
        return languageRepository.save(language);
    }

    private Certification saveCertification(CvDTO.Certification entry, User user) {
        Certification certification = findOrCreate(entry.getId(), "cert-",
                id -> certificationRepository.findByIdAndUserId(id, user.getId()), Certification::new);
        certification.setUser(user);
        certification.setTitle(CvDraftMapper.text(entry.getTitle()));
        certification.setIssuer(CvDraftMapper.text(entry.getIssuer()));
        String submittedDate = CvDraftMapper.text(entry.getDate());
        String date = submittedDate.strip();
        if (!submittedDate.equals(CvDraftMapper.text(certification.getDate())) && !date.isEmpty()) {
            try {
                if (!date.matches("[0-9]{4}-[0-9]{2}")) throw new DateTimeParseException("Invalid month", date, 0);
                YearMonth certificationMonth = YearMonth.parse(date);
                if (certificationMonth.getYear() < 1 || certificationMonth.isAfter(currentMonth())) {
                    throw new IllegalArgumentException("La fecha de certificación debe ser de este mes o anterior.");
                }
            } catch (DateTimeParseException e) {
                throw new IllegalArgumentException("Elige un mes y un año válidos para la certificación.");
            }
        }
        certification.setDate(submittedDate.equals(CvDraftMapper.text(certification.getDate())) ? submittedDate : date);
        if (entry.getIncludeInCv() != null) certification.setIncludeInCv(entry.getIncludeInCv());
        return certificationRepository.save(certification);
    }

    private static <Item, Entry> void replaceItems(
            List<Item> target, List<Entry> entries, Function<Entry, Item> save) {
        target.clear();
        if (entries == null) {
            return;
        }
        for (Entry entry : entries) {
            if (entry == null) {
                throw new IllegalArgumentException("Hay un elemento vacío en el CV");
            }
            Item item = save.apply(entry);
            if (target.contains(item)) {
                throw new IllegalArgumentException("Hay un elemento repetido en el CV");
            }
            target.add(item);
        }
    }

    private static <Item> Item findOrCreate(
            String id, String temporaryPrefix, Function<Long, Optional<Item>> findOwned, Supplier<Item> create) {
        if (id == null || id.isBlank() || id.startsWith(temporaryPrefix)) {
            return create.get();
        }
        try {
            return findOwned.apply(Long.parseLong(id))
                    .orElseThrow(() -> new IllegalArgumentException("No se encontró un elemento del CV"));
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("El identificador de un elemento del CV no es válido", e);
        }
    }

    private void replaceSkills(CvDraft draft, CvDTO.Skills skills, User user) {
        draft.getSkills().clear();
        addSkills(draft, skills.getLanguages(), CvDraftMapper.LANGUAGES, user);
        addSkills(draft, skills.getDatabases(), CvDraftMapper.DATABASES, user);
        addSkills(draft, skills.getTechnologies(), CvDraftMapper.TECHNOLOGIES, user);
        addSkills(draft, skills.getTesting(), CvDraftMapper.TESTING, user);
        addSkills(draft, skills.getTools(), CvDraftMapper.TOOLS, user);
    }

    private void addSkills(CvDraft draft, String csv, String categoryName, User user) {
        if (csv == null || csv.isBlank()) {
            return;
        }
        SkillCategory category = skillCategoryRepository.findByName(categoryName)
                .orElseThrow(() -> new IllegalStateException("Falta la categoría de habilidades " + categoryName));
        List<String> names = Arrays.stream(csv.split(","))
                .map(String::trim)
                .filter(name -> !name.isEmpty())
                .distinct()
                .toList();
        for (String name : names) {
            Skill skill = skillRepository.findFirstByNameAndUserIdAndCategoryIdOrderByIdAsc(
                            name, user.getId(), category.getId())
                    .orElseGet(() -> skillRepository.save(new Skill(null, user, category, name)));
            // MySQL may resolve names that differ only in case or accent to the same row.
            if (!draft.getSkills().contains(skill)) {
                draft.getSkills().add(skill);
            }
        }
    }

    private static void validateDates(CvDTO.Experience entry, Employment existing) {
        if (existing.getId() != null
                && CvDraftMapper.text(existing.getStartMonth()).equals(CvDraftMapper.text(entry.getStartMonth()))
                && CvDraftMapper.text(existing.getStartYear()).equals(CvDraftMapper.text(entry.getStartYear()))
                && CvDraftMapper.text(existing.getEndMonth()).equals(CvDraftMapper.text(entry.getEndMonth()))
                && CvDraftMapper.text(existing.getEndYear()).equals(CvDraftMapper.text(entry.getEndYear()))
                && Boolean.TRUE.equals(existing.getIsCurrent()) == entry.isCurrent()) {
            return;
        }

        validatePeriod(entry.getStartMonth(), entry.getStartYear(), entry.getEndMonth(), entry.getEndYear(), entry.isCurrent());
    }

    private static void validatePeriod(String startMonth, String startYear, String endMonth, String endYear, boolean current) {
        YearMonth start = monthAndYear(startMonth, startYear);
        if (current) {
            return;
        }
        YearMonth end = monthAndYear(endMonth, endYear);
        boolean reversedYears = startYear != null && !startYear.isBlank() && endYear != null && !endYear.isBlank()
                && endYear.compareTo(startYear) < 0;
        if (reversedYears || (start != null && end != null && end.isBefore(start))) {
            throw new IllegalArgumentException("La fecha de fin no puede ser anterior a la de inicio");
        }
    }

    private static YearMonth monthAndYear(String month, String year) {
        boolean hasMonth = month != null && !month.isBlank();
        boolean hasYear = year != null && !year.isBlank();
        int monthNumber = hasMonth ? MONTHS.indexOf(month) + 1 : 0;
        if (hasMonth && monthNumber == 0) {
            throw new IllegalArgumentException("Selecciona un mes válido");
        }
        if (hasYear && !year.matches("[0-9]{4}")) {
            throw new IllegalArgumentException("Escribe un año de cuatro cifras");
        }
        if (!hasYear) return null;
        int yearNumber = Integer.parseInt(year);
        YearMonth now = currentMonth();
        if (yearNumber < 1 || yearNumber > now.getYear()
                || (hasMonth && yearNumber == now.getYear() && monthNumber > now.getMonthValue())) {
            throw new IllegalArgumentException("La fecha debe ser de este mes o anterior.");
        }
        return hasMonth ? YearMonth.of(yearNumber, monthNumber) : null;
    }

    private static YearMonth currentMonth() {
        return YearMonth.now(ZoneId.of("America/Mexico_City"));
    }
}
