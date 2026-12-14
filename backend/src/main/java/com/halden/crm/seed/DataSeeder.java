package com.halden.crm.seed;

import com.halden.crm.activity.Activity;
import com.halden.crm.activity.ActivityRepository;
import com.halden.crm.activity.ActivityType;
import com.halden.crm.company.Company;
import com.halden.crm.company.CompanyRepository;
import com.halden.crm.contact.Contact;
import com.halden.crm.contact.ContactRepository;
import com.halden.crm.contact.ContactStatus;
import com.halden.crm.deal.Deal;
import com.halden.crm.deal.DealRepository;
import com.halden.crm.deal.DealStage;
import com.halden.crm.user.Role;
import com.halden.crm.user.User;
import com.halden.crm.user.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final ContactRepository contactRepository;
    private final DealRepository dealRepository;
    private final ActivityRepository activityRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserRepository userRepository,
            CompanyRepository companyRepository,
            ContactRepository contactRepository,
            DealRepository dealRepository,
            ActivityRepository activityRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.companyRepository = companyRepository;
        this.contactRepository = contactRepository;
        this.dealRepository = dealRepository;
        this.activityRepository = activityRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        User admin = user("admin@halden.dev", "Halden Admin", Role.ADMIN);
        User manager = user("manager@halden.dev", "Maya Chen", Role.MANAGER);
        User rep = user("rep@halden.dev", "Riley Park", Role.REP);
        user("jordan@halden.dev", "Jordan Lee", Role.REP);

        Company acme = company("Acme Corp", "acme.com", "SaaS", "50-200", "+1 415 555 0100", "https://acme.com", admin);
        Company northwind = company("Northwind Traders", "northwind.io", "Logistics", "200-500", "+1 206 555 0142", "https://northwind.io", manager);
        Company globex = company("Globex", "globex.com", "Manufacturing", "1000+", "+1 312 555 0188", "https://globex.com", rep);
        Company initech = company("Initech", "initech.dev", "Fintech", "20-50", "+1 512 555 0119", "https://initech.dev", manager);
        Company umbrella = company("Umbrella Health", "umbrella.health", "Healthcare", "500-1000", "+1 617 555 0155", "https://umbrella.health", rep);

        Contact claire = contact("Claire", "Bennett", "claire@acme.com", "VP of Sales", acme, ContactStatus.CUSTOMER, admin);
        Contact marcus = contact("Marcus", "Webb", "marcus@acme.com", "RevOps Lead", acme, ContactStatus.PROSPECT, rep);
        Contact priya = contact("Priya", "Nair", "priya@northwind.io", "COO", northwind, ContactStatus.CUSTOMER, manager);
        Contact dan = contact("Dan", "Okafor", "dan@northwind.io", "Procurement", northwind, ContactStatus.LEAD, rep);
        Contact sofia = contact("Sofia", "Reyes", "sofia@globex.com", "Head of Ops", globex, ContactStatus.PROSPECT, rep);
        Contact liam = contact("Liam", "Foster", "liam@initech.dev", "CEO", initech, ContactStatus.LEAD, manager);
        Contact hana = contact("Hana", "Sato", "hana@umbrella.health", "Director IT", umbrella, ContactStatus.CUSTOMER, admin);
        Contact owen = contact("Owen", "Price", "owen@umbrella.health", "Security", umbrella, ContactStatus.CHURNED, admin);

        Deal renewal = deal("Acme annual renewal", "48000", DealStage.NEGOTIATION, acme, claire, admin, 14, 80);
        Deal expansion = deal("Acme workspace expansion", "21000", DealStage.PROPOSAL, acme, marcus, rep, 30, 55);
        Deal freight = deal("Northwind freight rollout", "96000", DealStage.QUALIFIED, northwind, priya, manager, 45, 40);
        Deal analytics = deal("Northwind analytics add-on", "14500", DealStage.LEAD, northwind, dan, rep, 60, 20);
        Deal factory = deal("Globex factory pilot", "125000", DealStage.PROPOSAL, globex, sofia, rep, 25, 60);
        Deal fintech = deal("Initech compliance suite", "32000", DealStage.LEAD, initech, liam, manager, 70, 15);
        Deal health = deal("Umbrella enterprise plan", "88000", DealStage.WON, umbrella, hana, admin, -5, 100);
        Deal security = deal("Umbrella security review", "9000", DealStage.LOST, umbrella, owen, rep, -12, 0);
        Deal onboarding = deal("Acme onboarding package", "7500", DealStage.WON, acme, claire, rep, -2, 100);
        Deal pilot = deal("Northwind pilot extension", "18000", DealStage.NEGOTIATION, northwind, priya, manager, 10, 75);

        activity(ActivityType.CALL, "Discovery call with Acme", claire, renewal, acme, admin, LocalDateTime.now().plusHours(3), false);
        activity(ActivityType.EMAIL, "Send pricing deck to Marcus", marcus, expansion, acme, rep, LocalDateTime.now().plusDays(1), false);
        activity(ActivityType.MEETING, "Northwind rollout planning", priya, freight, northwind, manager, LocalDateTime.now().plusDays(2), false);
        activity(ActivityType.TASK, "Prepare Globex pilot scope", sofia, factory, globex, rep, LocalDateTime.now().plusDays(-1), false);
        activity(ActivityType.CALL, "Follow up on Initech compliance", liam, fintech, initech, manager, LocalDateTime.now().plusDays(-3), false);
        activity(ActivityType.NOTE, "Umbrella security concerns captured", owen, security, umbrella, rep, LocalDateTime.now().plusDays(-6), true);
        activity(ActivityType.TASK, "Send welcome pack to Hana", hana, health, umbrella, admin, LocalDateTime.now().plusDays(-2), true);
        activity(ActivityType.MEETING, "Quarterly business review with Acme", claire, renewal, acme, admin, LocalDateTime.now().plusDays(4), false);
    }

    private User user(String email, String fullName, Role role) {
        User user = new User();
        user.setEmail(email);
        user.setFullName(fullName);
        user.setRole(role);
        user.setPasswordHash(passwordEncoder.encode("halden123"));
        return userRepository.save(user);
    }

    private Company company(String name, String domain, String industry, String size,
                            String phone, String website, User owner) {
        Company company = new Company();
        company.setName(name);
        company.setDomain(domain);
        company.setIndustry(industry);
        company.setSize(size);
        company.setPhone(phone);
        company.setWebsite(website);
        company.setOwner(owner);
        return companyRepository.save(company);
    }

    private Contact contact(String firstName, String lastName, String email, String title,
                            Company company, ContactStatus status, User owner) {
        Contact contact = new Contact();
        contact.setFirstName(firstName);
        contact.setLastName(lastName);
        contact.setEmail(email);
        contact.setTitle(title);
        contact.setCompany(company);
        contact.setStatus(status);
        contact.setOwner(owner);
        return contactRepository.save(contact);
    }

    private Deal deal(String title, String amount, DealStage stage, Company company,
                      Contact contact, User owner, int closeInDays, int probability) {
        Deal deal = new Deal();
        deal.setTitle(title);
        deal.setAmount(new BigDecimal(amount));
        deal.setCurrency("USD");
        deal.setStage(stage);
        deal.setCompany(company);
        deal.setPrimaryContact(contact);
        deal.setOwner(owner);
        deal.setProbability(probability);
        deal.setExpectedCloseDate(LocalDate.now().plusDays(closeInDays));
        if (stage == DealStage.WON || stage == DealStage.LOST) {
            deal.setClosedAt(Instant.now());
        }
        return dealRepository.save(deal);
    }

    private void activity(ActivityType type, String subject, Contact contact, Deal deal, Company company,
                          User owner, LocalDateTime dueAt, boolean completed) {
        Activity activity = new Activity();
        activity.setType(type);
        activity.setSubject(subject);
        activity.setContact(contact);
        activity.setDeal(deal);
        activity.setCompany(company);
        activity.setOwner(owner);
        activity.setDueAt(dueAt);
        activity.setCompletedAt(completed ? Instant.now() : null);
        activityRepository.save(activity);
    }
}
