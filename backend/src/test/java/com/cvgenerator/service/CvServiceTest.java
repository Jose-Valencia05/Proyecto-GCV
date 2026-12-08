package com.cvgenerator.service;

import com.cvgenerator.entity.Employment;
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
import com.cvgenerator.service.dto.SummaryDTO;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicLong;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CvServiceTest {
    private static final String EMAIL = "qa@example.test";
    private static final long ACCOUNT_ID = 1L;

    @Mock private CvDraftRepository draftRepository;
    @Mock private UserRepository userRepository;
    @Mock private EmploymentRepository employmentRepository;
    @Mock private AcademicFormationRepository educationRepository;
    @Mock private LanguageRepository languageRepository;
    @Mock private CertificationRepository certificationRepository;
    @Mock private SkillRepository skillRepository;
    @Mock private SkillCategoryRepository categoryRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private CvService service;

    @BeforeEach
    void setUp() {
        service = new CvService(draftRepository, userRepository, employmentRepository, educationRepository,
                languageRepository, certificationRepository, skillRepository, categoryRepository,
                new CvDraftMapper(objectMapper));
    }

    @Test
    void returnsSavedIdsInRequestOrderAndAcceptsPartialDates() {
        givenLockedAccount();
        when(draftRepository.findByUserId(ACCOUNT_ID)).thenReturn(Optional.empty());
        AtomicLong sequence = new AtomicLong(20);
        when(employmentRepository.save(any(Employment.class))).thenAnswer(invocation -> {
            Employment employment = invocation.getArgument(0);
            employment.setId(sequence.incrementAndGet());
            return employment;
        });
        when(draftRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        CvDTO.Experience first = new CvDTO.Experience();
        first.setId("exp-first");
        first.setStartYear("2021");
        first.setTags(List.of("backend"));
        CvDTO.Experience second = new CvDTO.Experience();
        second.setId("exp-second");
        second.setCurrent(true);
        CvDTO request = new CvDTO();
        request.setExperience(List.of(first, second));

        CvDTO saved = service.saveMyCv(EMAIL, request);

        assertThat(saved.getExperience()).extracting(CvDTO.Experience::getId).containsExactly("21", "22");
        assertThat(saved.getExperience().get(0).getTags()).containsExactly("backend");
        assertThat(saved.getExperience().get(1).isCurrent()).isTrue();
    }

    @Test
    void rejectsAnUnownedReferenceBeforePersistingTheItem() {
        givenLockedAccount();
        when(draftRepository.findByUserId(ACCOUNT_ID)).thenReturn(Optional.empty());
        when(employmentRepository.findByIdAndUserId(12L, ACCOUNT_ID)).thenReturn(Optional.empty());
        CvDTO.Experience experience = new CvDTO.Experience();
        experience.setId("12");
        CvDTO request = new CvDTO();
        request.setExperience(List.of(experience));

        assertThatIllegalArgumentException().isThrownBy(() -> service.saveMyCv(EMAIL, request))
                .withMessage("No se encontró un elemento del CV");

        verify(employmentRepository).findByIdAndUserId(12L, ACCOUNT_ID);
        verify(draftRepository).findByUserId(ACCOUNT_ID);
        verifyNoInteractions(educationRepository, languageRepository, certificationRepository);
    }

    @Test
    void rejectsAnEndDateBeforeTheStartDate() {
        givenLockedAccount();
        when(draftRepository.findByUserId(ACCOUNT_ID)).thenReturn(Optional.empty());
        CvDTO.Experience experience = new CvDTO.Experience();
        experience.setStartMonth("Diciembre");
        experience.setStartYear("2021");
        experience.setEndMonth("Enero");
        experience.setEndYear("2021");
        CvDTO request = new CvDTO();
        request.setExperience(List.of(experience));

        assertThatIllegalArgumentException().isThrownBy(() -> service.saveMyCv(EMAIL, request))
                .withMessage("La fecha de fin no puede ser anterior a la de inicio");

        verifyNoInteractions(employmentRepository);
    }

    @Test
    void rejectsFutureStartsAndInvalidCertificationMonths() {
        givenLockedAccount();
        when(draftRepository.findByUserId(ACCOUNT_ID)).thenReturn(Optional.empty());
        CvDTO.Experience experience = new CvDTO.Experience();
        experience.setStartYear(Integer.toString(java.time.Year.now().getValue() + 1));
        experience.setCurrent(true);
        CvDTO cv = new CvDTO();
        cv.setExperience(List.of(experience));
        assertThatIllegalArgumentException().isThrownBy(() -> service.saveMyCv(EMAIL, cv))
                .withMessage("La fecha debe ser de este mes o anterior.");
        CvDTO.Certification certification = new CvDTO.Certification();
        certification.setDate("texto no es fecha");
        cv.setExperience(List.of());
        cv.setCertifications(List.of(certification));
        assertThatIllegalArgumentException().isThrownBy(() -> service.saveMyCv(EMAIL, cv))
                .withMessage("Elige un mes y un año válidos para la certificación.");
        verifyNoInteractions(employmentRepository, certificationRepository);
    }

    @Test
    void exposesBooleanFieldsUnderTheNamesUsedByTheEditor() throws Exception {
        CvDTO.Experience experience = objectMapper.readValue("{\"isCurrent\":true}", CvDTO.Experience.class);
        SummaryDTO summary = objectMapper.readValue("{\"active\":true}", SummaryDTO.class);

        JsonNode experienceJson = objectMapper.valueToTree(experience);
        JsonNode summaryJson = objectMapper.valueToTree(summary);

        assertThat(experienceJson.get("isCurrent").booleanValue()).isTrue();
        assertThat(experienceJson.has("current")).isFalse();
        assertThat(summaryJson.get("isActive").booleanValue()).isTrue();
        assertThat(summaryJson.has("active")).isFalse();
    }

    private void givenLockedAccount() {
        User account = new User();
        account.setId(ACCOUNT_ID);
        account.setEmail(EMAIL);
        when(userRepository.findByEmailForUpdate(EMAIL)).thenReturn(Optional.of(account));
    }
}
